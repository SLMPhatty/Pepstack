import { GoalId, ExperienceLevel, Peptide } from '../types';
import { peptides } from './peptides';
import { goals as allGoals } from './goals';

export interface Recommendation {
  peptide: Peptide;
  reason: string;
  matchedGoals: GoalId[];
}

function getGoalLabel(id: GoalId): string {
  return allGoals.find((g) => g.id === id)?.label ?? id;
}

export function getRecommendedPeptides(
  selectedGoals: GoalId[],
  level: ExperienceLevel,
): Recommendation[] {
  const levelOrder: Record<ExperienceLevel, number> = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
  };
  const userLevel = levelOrder[level];

  // Score each peptide — weight by goal priority (first selected = highest weight)
  const scored = peptides
    .filter((p) => levelOrder[p.experienceLevel] <= userLevel)
    .map((p) => {
      const matched = p.goals.filter((g) => selectedGoals.includes(g));
      let score = 0;
      for (const g of matched) {
        const priorityIndex = selectedGoals.indexOf(g);
        score += selectedGoals.length - priorityIndex; // first goal = highest points
      }
      return { peptide: p, score, matchedGoals: matched };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  // Pick top 4 with diversity — ensure we cover as many selected goals as possible
  const result: typeof scored = [];
  const coveredGoals = new Set<GoalId>();

  // First pass: pick the best peptide for each goal (in priority order)
  for (const goalId of selectedGoals) {
    if (result.length >= 4) break;
    const best = scored.find(
      (item) =>
        !result.some((r) => r.peptide.id === item.peptide.id) &&
        item.matchedGoals.includes(goalId),
    );
    if (best) {
      result.push(best);
      best.matchedGoals.forEach((g) => coveredGoals.add(g));
    }
  }

  // Second pass: fill remaining slots (up to 4) with highest-scored unused peptides
  for (const item of scored) {
    if (result.length >= 4) break;
    if (!result.some((r) => r.peptide.id === item.peptide.id)) {
      result.push(item);
    }
  }

  // Sort final results by score descending
  result.sort((a, b) => b.score - a.score);

  // Generate human-readable reasons
  return result.map((item) => {
    const labels = item.matchedGoals
      .sort((a, b) => selectedGoals.indexOf(a) - selectedGoals.indexOf(b))
      .slice(0, 3)
      .map(getGoalLabel);

    const reason =
      labels.length === 1
        ? `Recommended for ${labels[0]}`
        : `Best match for ${labels.slice(0, -1).join(', ')} & ${labels[labels.length - 1]}`;

    return {
      peptide: item.peptide,
      reason,
      matchedGoals: item.matchedGoals,
    };
  });
}
