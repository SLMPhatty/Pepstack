import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, GoalId, ExperienceLevel, ProtocolEntry, TimeOfDay, DayOfWeek } from '../types';

const KEY = 'pepstack-v1-profile';

const defaults: UserProfile = {
  onboardingComplete: false,
  disclaimerAccepted: false,
  selectedGoals: [],
  experienceLevel: 'beginner',
  isPremium: false,
  savedStack: [],
  protocols: [],
};

export async function getUserProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { ...defaults };
    const profile: UserProfile = { ...defaults, ...JSON.parse(raw) };

    // Migrate protocol entries from old frequencyDays format to scheduledDays
    if (profile.protocols?.length) {
      let migrated = false;
      profile.protocols = profile.protocols.map((entry: any) => {
        const patched = { ...entry };
        if (!patched.scheduledDays) {
          migrated = true;
          const freq: number = patched.frequencyDays ?? 1;
          if (freq <= 1) patched.scheduledDays = [0, 1, 2, 3, 4, 5, 6];
          else if (freq === 2) patched.scheduledDays = [1, 3, 5, 0];
          else if (freq === 3) patched.scheduledDays = [1, 4];
          else patched.scheduledDays = [1];
          patched.doseAmount = patched.doseAmount ?? '';
        }
        if (!patched.completedDates) {
          migrated = true;
          patched.completedDates = [];
        }
        return patched;
      });
      if (migrated) {
        await AsyncStorage.setItem(KEY, JSON.stringify(profile));
      }
    }

    return profile;
  } catch {
    return { ...defaults };
  }
}

async function save(profile: UserProfile) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Silently fail — data will be re-read from defaults next time
  }
}

export async function saveUserProfile(profile: UserProfile) {
  await save(profile);
}

export async function completeOnboarding() {
  const p = await getUserProfile();
  await save({ ...p, onboardingComplete: true, disclaimerAccepted: true });
}

export async function setSelectedGoals(goals: GoalId[]) {
  const p = await getUserProfile();
  await save({ ...p, selectedGoals: goals });
}

export async function setExperienceLevel(level: ExperienceLevel) {
  const p = await getUserProfile();
  await save({ ...p, experienceLevel: level });
}

export async function setPremium(value: boolean) {
  const p = await getUserProfile();
  await save({ ...p, isPremium: value });
}

export const FREE_STACK_LIMIT = 2;

export async function addToStack(peptideId: string): Promise<boolean> {
  const p = await getUserProfile();
  if (p.savedStack.includes(peptideId)) return true;
  if (!p.isPremium && p.savedStack.length >= FREE_STACK_LIMIT) return false;
  await save({ ...p, savedStack: [...p.savedStack, peptideId] });
  return true;
}

export async function removeFromStack(peptideId: string) {
  const p = await getUserProfile();
  await save({ ...p, savedStack: p.savedStack.filter((id) => id !== peptideId) });
}

// Protocol tracking
export async function addProtocol(entry: ProtocolEntry) {
  const p = await getUserProfile();
  const existing = p.protocols.findIndex((e) => e.peptideId === entry.peptideId);
  const protocols =
    existing >= 0
      ? p.protocols.map((e, i) => (i === existing ? entry : e))
      : [...p.protocols, entry];
  await save({ ...p, protocols });
}

export async function removeProtocol(peptideId: string) {
  const p = await getUserProfile();
  await save({ ...p, protocols: p.protocols.filter((e) => e.peptideId !== peptideId) });
}

export async function toggleProtocolCompletion(peptideId: string, date: string) {
  const p = await getUserProfile();
  const protocols = p.protocols.map((entry) => {
    if (entry.peptideId !== peptideId) return entry;
    const dates = entry.completedDates ?? [];
    const completed = dates.includes(date)
      ? dates.filter((d) => d !== date)
      : [...dates, date];
    return { ...entry, completedDates: completed };
  });
  await save({ ...p, protocols });
}

export function isDateScheduled(entry: ProtocolEntry, dateStr: string): boolean {
  if (!entry.scheduledDays?.length) return false;
  const date = new Date(dateStr + 'T12:00:00');
  const start = new Date(entry.startDate + 'T12:00:00');
  const endDate = new Date(start);
  endDate.setDate(endDate.getDate() + (entry.cycleLengthWeeks ?? 8) * 7);
  if (date < start || date > endDate) return false;
  return entry.scheduledDays.includes(date.getDay() as DayOfWeek);
}

export function getCycleProgress(entry: ProtocolEntry): { week: number; total: number; isComplete: boolean } {
  const total = entry.cycleLengthWeeks ?? 8;
  const start = new Date(entry.startDate + 'T12:00:00');
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const diffWeeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000)) + 1;
  const clamped = Math.min(Math.max(diffWeeks, 1), total);
  return {
    week: clamped,
    total,
    isComplete: diffWeeks > total,
  };
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export async function resetAll() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // Best-effort cleanup
  }
}
