
import type { Assessment } from '../types/assessment';

export interface TopicPerformance {
  subject: string;
  topic: string;
  percentage: number;
  assessmentCount: number;
}

export function calculatePercentage(
  assessment: Assessment
): number {
  if (assessment.totalPoints <= 0) {
    return 0;
  }

  return Math.round(
    (assessment.earnedPoints / assessment.totalPoints) * 100
  );
}

export function calculateTopicPerformance(
  assessments: Assessment[]
): TopicPerformance[] {
  const groups = new Map<string, Assessment[]>();

  for (const assessment of assessments) {
    if (
      !Number.isFinite(assessment.earnedPoints) ||
      !Number.isFinite(assessment.totalPoints) ||
      assessment.totalPoints <= 0 ||
      assessment.earnedPoints < 0 ||
      assessment.earnedPoints > assessment.totalPoints
    ) {
      continue;
    }

    const key = JSON.stringify([
      assessment.subject.trim().toLowerCase(),
      assessment.topic.trim().toLowerCase(),
    ]);

    const existing = groups.get(key) ?? [];

    groups.set(key, [...existing, assessment]);
  }

  const results: TopicPerformance[] = [];

  for (const group of groups.values()) {
    const first = group[0];

    if (!first) continue;

    const earned = group.reduce(
      (sum, assessment) => sum + assessment.earnedPoints,
      0
    );

    const total = group.reduce(
      (sum, assessment) => sum + assessment.totalPoints,
      0
    );

    results.push({
      subject: first.subject,
      topic: first.topic,
      percentage: Math.round((earned / total) * 100),
      assessmentCount: group.length,
    });
  }

  return results.sort(
    (a, b) => a.percentage - b.percentage
  );
}
