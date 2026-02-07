import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

export interface VitalityResult {
  score: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  summaryText: string;
}

export function calculateDailyScore(logs: HealthLog[]): VitalityResult {
  if (logs.length === 0) {
    return {
      score: 100,
      riskLevel: 'Low',
      summaryText: 'No health data recorded today. Add readings to get your vitality score.',
    };
  }

  // Use only the LATEST reading for instant feedback
  const latest = logs[logs.length - 1];

  let score = 100;
  let deductions: string[] = [];

  // Deduct for high BPM (>100)
  if (latest.bpm > 100) {
    const over = latest.bpm - 100;
    // Larger penalty the higher the BPM (2 pts per BPM over 100, capped at 60)
    const penalty = Math.min(over * 2, 60);
    score -= penalty;
    deductions.push(`elevated heart rate (${latest.bpm} BPM)`);
  }

  // Deduct for low SpO2 (<95%)
  if (latest.spo2 !== null && Number(latest.spo2) < 95) {
    const under = 95 - Number(latest.spo2);
    // 5 pts per point under 95, capped at 40
    const penalty = Math.min(under * 5, 40);
    score -= penalty;
    deductions.push(`low oxygen (${latest.spo2}%)`);
  }

  // Floor at 0
  score = Math.max(0, score);

  // Determine risk level
  let riskLevel: 'Low' | 'Moderate' | 'High';
  if (score > 80) {
    riskLevel = 'Low';
  } else if (score >= 50) {
    riskLevel = 'Moderate';
  } else {
    riskLevel = 'High';
  }

  // Generate summary text
  let summaryText: string;
  if (riskLevel === 'Low') {
    summaryText = 'Your cardiovascular load is optimal. Keep up the healthy routine!';
  } else if (riskLevel === 'Moderate') {
    const issues = deductions.length > 0 ? deductions.join(', ') : 'some irregular patterns';
    summaryText = `Moderate activity: ${issues}. Consider rest and hydration.`;
  } else {
    const issues = deductions.length > 0 ? deductions.join(', ') : 'concerning patterns';
    summaryText = `Attention needed: ${issues}. Please consult your healthcare provider.`;
  }

  return { score, riskLevel, summaryText };
}

export function getScoreColor(riskLevel: 'Low' | 'Moderate' | 'High'): string {
  switch (riskLevel) {
    case 'Low':
      return 'hsl(var(--success))';
    case 'Moderate':
      return 'hsl(var(--warning))';
    case 'High':
      return 'hsl(var(--destructive))';
  }
}

export function getScoreColorClass(riskLevel: 'Low' | 'Moderate' | 'High'): string {
  switch (riskLevel) {
    case 'Low':
      return 'text-success';
    case 'Moderate':
      return 'text-warning';
    case 'High':
      return 'text-destructive';
  }
}

export function getRiskBgClass(riskLevel: 'Low' | 'Moderate' | 'High'): string {
  switch (riskLevel) {
    case 'Low':
      return 'bg-success/10 text-success border-success/20';
    case 'Moderate':
      return 'bg-warning/10 text-warning border-warning/20';
    case 'High':
      return 'bg-destructive/10 text-destructive border-destructive/20';
  }
}
