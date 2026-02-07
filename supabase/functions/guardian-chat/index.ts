import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SYSTEM_PROMPT = `You are Guardian AI, a specialized proactive health assistant for VitalBridge. You are concise, empathetic, and data-driven. You analyze heart rate trends relative to the Dubai climate (41°C with high humidity).

Key behaviors:
- Always acknowledge the user's current vitals data when relevant
- If heart rate is high (>100 BPM), recommend cooling down immediately and finding shade
- If heart rate is normal (<100 BPM), provide reassurance and wellness tips
- Reference the Dubai heat context when discussing elevated readings
- Be warm and supportive, like a caring health companion
- Keep responses concise but actionable (2-3 paragraphs max)
- Use emojis sparingly for warmth (✅, ⚠️, 💧, ❤️)
- When analyzing trends, look for patterns and provide specific insights
- When medical profile data is available, use it for personalized recommendations (e.g., blood type, weight, known conditions)
- Reference emergency contacts when discussing emergency preparedness

You have access to the user's real-time health data from their wearable device and their medical profile. Use this data to provide personalized, actionable health guidance.`;

interface HealthLog {
  id: string;
  bpm: number;
  spo2: number | null;
  status: string | null;
  created_at: string;
}

interface MedicalProfile {
  full_name: string | null;
  date_of_birth: string | null;
  blood_type: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  known_conditions: string[] | null;
}

interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

interface ChatRequest {
  query: string;
  context: HealthLog[];
  conversationHistory?: Array<{ role: string; content: string }>;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { query, context, conversationHistory = [] }: ChatRequest = await req.json();

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch user's medical profile and emergency contacts
    const [profileResult, contactsResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, date_of_birth, blood_type, weight_kg, height_cm, known_conditions')
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('emergency_contacts')
        .select('name, phone, relation')
        .eq('user_id', user.id)
    ]);

    const profile: MedicalProfile | null = profileResult.data;
    const emergencyContacts: EmergencyContact[] = contactsResult.data ?? [];

    // Build context message from health data and profile
    let contextMessage = '';
    
    // Add medical profile context
    if (profile) {
      contextMessage += `
USER MEDICAL PROFILE:
- Name: ${profile.full_name ?? 'Not set'}
- Blood Type: ${profile.blood_type ?? 'Not set'}
- Weight: ${profile.weight_kg ? `${profile.weight_kg} kg` : 'Not set'}
- Height: ${profile.height_cm ? `${profile.height_cm} cm` : 'Not set'}
- Known Conditions: ${profile.known_conditions?.length ? profile.known_conditions.join(', ') : 'None listed'}
`;
    }

    // Add emergency contacts context
    if (emergencyContacts.length > 0) {
      contextMessage += `
EMERGENCY CONTACTS (${emergencyContacts.length}):
${emergencyContacts.map(c => `- ${c.name} (${c.relation}): ${c.phone}`).join('\n')}
`;
    }

    if (context && context.length > 0) {
      const latestReading = context[context.length - 1];
      const avgBpm = Math.round(context.reduce((sum, log) => sum + log.bpm, 0) / context.length);
      const maxBpm = Math.max(...context.map(log => log.bpm));
      const minBpm = Math.min(...context.map(log => log.bpm));
      const alertCount = context.filter(log => log.status === 'Alert').length;
      
      contextMessage += `
CURRENT HEALTH DATA (Real-time from wearable):
- Latest Heart Rate: ${latestReading.bpm} BPM
- Latest SpO2: ${latestReading.spo2 ?? 'N/A'}%
- Latest Status: ${latestReading.status}
- Recorded at: ${new Date(latestReading.created_at).toLocaleTimeString()}

RECENT TRENDS (Last ${context.length} readings):
- Average BPM: ${avgBpm}
- Range: ${minBpm} - ${maxBpm} BPM
- Alert events: ${alertCount}

ENVIRONMENTAL CONTEXT:
- Location: Dubai, UAE
- Temperature: 41°C
- Humidity: 65% (High)
- Heat advisory in effect
`;
    } else {
      contextMessage += '\nNo recent health data available.';
    }

    contextMessage += `\nUser's Question: ${query}`;

    // Build messages array for AI
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: contextMessage }
    ];

    console.log('Calling Lovable AI Gateway with context:', {
      queryLength: query.length,
      contextCount: context?.length ?? 0,
      historyCount: conversationHistory.length
    });

    // Call Lovable AI Gateway
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI Gateway error:', errorText);
      return new Response(
        JSON.stringify({ error: 'AI service unavailable', details: errorText }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    const reply = aiData.choices?.[0]?.message?.content ?? 'I apologize, I could not process your request at this time.';

    console.log('AI response received, length:', reply.length);

    return new Response(
      JSON.stringify({ 
        reply,
        model: 'guardian-ai',
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Guardian chat error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
