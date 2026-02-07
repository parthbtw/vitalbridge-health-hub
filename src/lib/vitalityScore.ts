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

  let score = 100;
  let deductions: string[] = [];

  // Filter to last 24 hours
  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const recentLogs = logs.filter(log => new Date(log.created_at) >= twentyFourHoursAgo);

  if (recentLogs.length === 0) {
    return {
      score: 100,
      riskLevel: 'Low',
      summaryText: 'No recent health data. Your last reading was more than 24 hours ago.',
    };
  }

  // Count BPM over 100
  const highBpmCount = recentLogs.filter(log => log.bpm > 100).length;
  if (highBpmCount > 0) {
    score -= highBpmCount;
    deductions.push(`${highBpmCount} elevated heart rate reading${highBpmCount > 1 ? 's' : ''}`);
  }

  // Count SpO2 under 95%
  const lowSpo2Count = recentLogs.filter(log => log.spo2 !== null && Number(log.spo2) < 95).length;
  if (lowSpo2Count > 0) {
    score -= lowSpo2Count * 2;
    deductions.push(`${lowSpo2Count} low oxygen reading${lowSpo2Count > 1 ? 's' : ''}`);
  }

  // Calculate average BPM
  const avgBpm = recentLogs.reduce((sum, log) => sum + log.bpm, 0) / recentLogs.length;
  if (avgBpm > 85) {
    score -= 10;
    deductions.push(`elevated average heart rate (${Math.round(avgBpm)} BPM)`);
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
    summaryText = 'Your cardiovascular load is optimal today. Keep up the healthy routine!';
  } else if (riskLevel === 'Moderate') {
    const issues = deductions.length > 0 ? deductions.join(', ') : 'some irregular patterns';
    summaryText = `Moderate activity detected: ${issues}. Consider rest and hydration.`;
  } else {
    const issues = deductions.length > 0 ? deductions.join(', ') : 'concerning patterns';
    summaryText = `Attention needed: ${issues}. Please consult your healthcare provider if symptoms persist.`;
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
