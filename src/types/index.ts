export type GoalId =
  | 'muscle'
  | 'sleep'
  | 'fat_loss'
  | 'energy'
  | 'tanning'
  | 'mitochondrial'
  | 'immune'
  | 'gut'
  | 'healing'
  | 'cognitive'
  | 'longevity'
  | 'sexual'
  | 'anxiety'
  | 'hair'
  | 'skin';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Goal {
  id: GoalId;
  label: string;
  icon: string;
  color: string;
  description: string;
}

export interface Peptide {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  goals: GoalId[];
  category: string;
  dosingProtocol: string;
  frequency: string;
  cycleLength: string;
  reconstitution: string;
  stacksWith: string[];
  sideEffects: string[];
  timing: string;
  experienceLevel: ExperienceLevel;
}

export type TimeOfDay = 'morning' | 'evening' | 'bedtime';

// 0 = Sunday, 1 = Monday, ..., 6 = Saturday (matches JS Date.getDay())
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface ProtocolEntry {
  peptideId: string;
  startDate: string;
  timeOfDay: TimeOfDay;
  doseAmount: string;
  scheduledDays: DayOfWeek[];
  cycleLengthWeeks: number;
  completedDates: string[];
}

export interface UserProfile {
  onboardingComplete: boolean;
  disclaimerAccepted: boolean;
  selectedGoals: GoalId[];
  experienceLevel: ExperienceLevel;
  isPremium: boolean;
  savedStack: string[];
  protocols: ProtocolEntry[];
}
