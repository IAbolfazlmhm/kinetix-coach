// Real-data motivation engine: Athlete XP, ranks, 14-day momentum strip, milestone badges, and next-goal nudges.
import { Exercise, LocalizedText, WorkoutProgram, WorkoutSession } from '../types/workout';
import { toFaDigits } from '../data/i18n';
import { calculateSessionVolumeKg, getCompletedWorkingSets, getLocalDateISO } from './coachingEngine';

export interface AthleteRank {
  level: number;
  minXp: number;
  maxXp: number;
  title: LocalizedText;
}

export const ATHLETE_RANKS: AthleteRank[] = [
  { level: 1, minXp: 0, maxXp: 250, title: { fa: 'تازه‌وارد', en: 'Starter' } },
  { level: 2, minXp: 250, maxXp: 650, title: { fa: 'مدعی', en: 'Contender' } },
  { level: 3, minXp: 650, maxXp: 1300, title: { fa: 'منظم آهنین', en: 'Iron Regular' } },
  { level: 4, minXp: 1300, maxXp: 2200, title: { fa: 'مهاجم', en: 'Striker' } },
  { level: 5, minXp: 2200, maxXp: 3500, title: { fa: 'پیشگام', en: 'Vanguard' } },
  { level: 6, minXp: 3500, maxXp: 5200, title: { fa: 'اوج قدرت', en: 'Apex' } },
  { level: 7, minXp: 5200, maxXp: 7600, title: { fa: 'تایتان', en: 'Titan' } },
  { level: 8, minXp: 7600, maxXp: 12000, title: { fa: 'افسانه', en: 'Legend' } },
];

export interface BadgeItem {
  id: string;
  icon: 'flame' | 'dumbbell' | 'trophy' | 'zap' | 'target' | 'shield' | 'award' | 'crown';
  title: LocalizedText;
  description: LocalizedText;
  unlocked: boolean;
  progress: number;
  target: number;
  unitLabel?: LocalizedText;
}

export interface MomentumDay {
  dateISO: string;
  dayShort: LocalizedText;
  trained: boolean;
  warmedUp: boolean;
  isToday: boolean;
}

export interface MotivationSnapshot {
  totalXp: number;
  rank: AthleteRank;
  nextRank: AthleteRank | null;
  xpIntoLevel: number;
  xpSpanForLevel: number;
  levelProgressPct: number;
  totalSessions: number;
  totalWorkingSets: number;
  totalVolumeKg: number;
  totalPrs: number;
  completedWarmups: number;
  bestSessionStreakWeeks: number;
  momentumDays: MomentumDay[];
  badges: BadgeItem[];
  unlockedCount: number;
  nextNudge: LocalizedText;
}

const WEEKDAY_SHORT: Array<{ fa: string; en: string }> = [
  { fa: 'ی', en: 'S' },
  { fa: 'د', en: 'M' },
  { fa: 'س', en: 'T' },
  { fa: 'چ', en: 'W' },
  { fa: 'پ', en: 'T' },
  { fa: 'ج', en: 'F' },
  { fa: 'ش', en: 'S' },
];

function computeCountsFromSessions(
  sessions: WorkoutSession[],
  exercisesById: Record<string, Exercise>
): { totalWorkingSets: number; totalVolumeKg: number; totalPrs: number } {
  const sortedAsc = [...sessions].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );
  const bestByExercise = new Map<string, { maxWeight: number; maxReps: number }>();
  let totalWorkingSets = 0;
  let totalVolumeKg = 0;
  let totalPrs = 0;

  for (const sess of sortedAsc) {
    totalVolumeKg += calculateSessionVolumeKg(sess, exercisesById);
    for (const exLog of sess.exercises) {
      const working = getCompletedWorkingSets(exLog);
      if (working.length === 0) continue;
      totalWorkingSets += working.length;

      let currentMaxWeight = -Infinity;
      let currentMaxReps = -Infinity;
      for (const s of working) {
        if (s.weightKg > currentMaxWeight) currentMaxWeight = s.weightKg;
        if (s.reps > currentMaxReps) currentMaxReps = s.reps;
      }

      const prev = bestByExercise.get(exLog.exerciseId);
      if (prev) {
        const ex = exercisesById[exLog.exerciseId];
        if (
          ex &&
          ex.weightMode !== 'bodyweight_only' &&
          currentMaxWeight > 0 &&
          currentMaxWeight > prev.maxWeight
        ) {
          totalPrs += 1;
        } else if (currentMaxReps > prev.maxReps) {
          totalPrs += 1;
        }
        if (currentMaxWeight > prev.maxWeight) prev.maxWeight = currentMaxWeight;
        if (currentMaxReps > prev.maxReps) prev.maxReps = currentMaxReps;
      } else {
        bestByExercise.set(exLog.exerciseId, {
          maxWeight: currentMaxWeight,
          maxReps: currentMaxReps,
        });
      }
    }
  }

  return {
    totalWorkingSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    totalPrs,
  };
}

export function computeSessionXpGain(
  workingSetsCompleted: number,
  prsCount: number,
  hitWeeklyGoalNow = false
): number {
  return 100 + workingSetsCompleted * 8 + prsCount * 45 + (hitWeeklyGoalNow ? 120 : 0);
}

export function computeMotivationSnapshot(params: {
  sessions: WorkoutSession[];
  exercisesById: Record<string, Exercise>;
  program: WorkoutProgram | undefined;
  balanceScore: number;
  weekStreak: number;
  weeklyCompletedCount: number;
  weeklyGoal: number;
  completedWarmupsCount?: number;
  warmupHistoryDates?: string[];
  now?: Date;
}): MotivationSnapshot {
  const {
    sessions,
    exercisesById,
    balanceScore,
    weekStreak,
    weeklyCompletedCount,
    weeklyGoal,
    completedWarmupsCount = 0,
    warmupHistoryDates = [],
    now = new Date(),
  } = params;

  const { totalWorkingSets, totalVolumeKg, totalPrs } = computeCountsFromSessions(
    sessions,
    exercisesById
  );
  const totalSessions = sessions.length;
  const completedWarmups = Math.max(completedWarmupsCount, warmupHistoryDates.length);

  // Transparent XP formula earned strictly from real logged training
  const totalXp =
    totalSessions * 100 +
    totalWorkingSets * 8 +
    totalPrs * 45 +
    completedWarmups * 25 +
    weekStreak * 80;

  let rankIdx = 0;
  for (let i = 0; i < ATHLETE_RANKS.length; i++) {
    if (totalXp >= ATHLETE_RANKS[i].minXp) rankIdx = i;
  }
  const rank = ATHLETE_RANKS[rankIdx];
  const nextRank = rankIdx < ATHLETE_RANKS.length - 1 ? ATHLETE_RANKS[rankIdx + 1] : null;
  const xpIntoLevel = totalXp - rank.minXp;
  const xpSpanForLevel = nextRank ? Math.max(1, nextRank.minXp - rank.minXp) : Math.max(1, rank.maxXp - rank.minXp);
  const levelProgressPct = nextRank
    ? Math.min(100, Math.round((xpIntoLevel / xpSpanForLevel) * 100))
    : 100;

  // Build 14-day momentum calendar strip
  const trainedDates = new Set(sessions.map((s) => s.dateISO));
  const warmupDates = new Set(warmupHistoryDates);
  const todayISO = getLocalDateISO(now);
  const momentumDays: MomentumDay[] = [];
  for (let offset = 13; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const iso = getLocalDateISO(d);
    momentumDays.push({
      dateISO: iso,
      dayShort: WEEKDAY_SHORT[d.getDay()],
      trained: trainedDates.has(iso),
      warmedUp: warmupDates.has(iso),
      isToday: iso === todayISO,
    });
  }

  // Real-data achievement badges
  const badges: BadgeItem[] = [
    {
      id: 'first-session',
      icon: 'zap',
      title: { fa: 'شروع قدرتمند', en: 'First Blood' },
      description: { fa: 'ثبت اولین جلسه تمرینی کامل', en: 'Log your first complete workout' },
      unlocked: totalSessions >= 1,
      progress: Math.min(totalSessions, 1),
      target: 1,
    },
    {
      id: 'five-sessions',
      icon: 'dumbbell',
      title: { fa: 'ریتم آهنین', en: 'Iron Rhythm' },
      description: { fa: 'تکمیل ۵ جلسه تمرینی', en: 'Complete 5 workouts' },
      unlocked: totalSessions >= 5,
      progress: Math.min(totalSessions, 5),
      target: 5,
    },
    {
      id: 'twenty-five-sessions',
      icon: 'crown',
      title: { fa: 'متعهد واقعی', en: 'Dedicated' },
      description: { fa: 'تکمیل ۲۵ جلسه تمرینی', en: 'Complete 25 workouts' },
      unlocked: totalSessions >= 25,
      progress: Math.min(totalSessions, 25),
      target: 25,
    },
    {
      id: 'hundred-sets',
      icon: 'target',
      title: { fa: 'صد ست کاری', en: 'Centurion' },
      description: { fa: 'ثبت ۱۰۰ ست کاری واقعی', en: 'Log 100 working sets' },
      unlocked: totalWorkingSets >= 100,
      progress: Math.min(totalWorkingSets, 100),
      target: 100,
    },
    {
      id: 'pr-breaker',
      icon: 'trophy',
      title: { fa: 'رکوردشکن', en: 'PR Breaker' },
      description: { fa: 'ثبت ۳ رکورد شخصی جدید', en: 'Hit 3 personal records' },
      unlocked: totalPrs >= 3,
      progress: Math.min(totalPrs, 3),
      target: 3,
    },
    {
      id: 'streak-3w',
      icon: 'flame',
      title: { fa: 'تداوم ۳ هفته‌ای', en: '3-Week Streak' },
      description: { fa: 'رسیدن به هدف هفتگی ۳ هفته پیاپی', en: 'Hit your weekly goal 3 weeks in a row' },
      unlocked: weekStreak >= 3,
      progress: Math.min(weekStreak, 3),
      target: 3,
    },
    {
      id: 'volume-10t',
      icon: 'award',
      title: { fa: 'باشگاه ۱۰ تُن', en: '10-Ton Club' },
      description: { fa: 'مجموع حجم جابه‌جاشده ۱۰٬۰۰۰ کیلوگرم', en: 'Move 10,000 kg total volume' },
      unlocked: totalVolumeKg >= 10000,
      progress: Math.min(totalVolumeKg, 10000),
      target: 10000,
    },
    {
      id: 'balanced-architect',
      icon: 'shield',
      title: { fa: 'معمار متوازن', en: 'Balanced Split' },
      description: { fa: 'امتیاز تعادل برنامه ۸۵ یا بالاتر', en: 'Build a plan scoring 85+ balance' },
      unlocked: balanceScore >= 85,
      progress: Math.min(balanceScore, 85),
      target: 85,
    },
    {
      id: 'warmup-pro',
      icon: 'zap',
      title: { fa: 'حرفه‌ای گرم‌کردن', en: 'Primed & Ready' },
      description: { fa: 'تکمیل ۵ گرم‌کردن هدایت‌شده سه‌بعدی', en: 'Finish 5 guided 3D warm-ups' },
      unlocked: completedWarmups >= 5,
      progress: Math.min(completedWarmups, 5),
      target: 5,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  // Smart motivating nudge based on closest tangible action
  let nextNudge: LocalizedText;
  const remainingThisWeek = Math.max(0, weeklyGoal - weeklyCompletedCount);
  if (totalSessions === 0) {
    nextNudge = {
      fa: 'اولین جلسه را امروز ثبت کنید تا +۱۰۰ امتیاز تجربه و نشان «شروع قدرتمند» باز شود.',
      en: 'Log your first session today to earn +100 XP and unlock First Blood.',
    };
  } else if (remainingThisWeek === 1) {
    nextNudge = {
      fa: 'فقط ۱ جلسه تا تکمیل هدف این هفته و حفظ زنجیره تداوم شما باقی مانده!',
      en: 'Just 1 workout left to close your weekly ring and protect your streak.',
    };
  } else if (remainingThisWeek > 1) {
    nextNudge = {
      fa: `${toFaDigits(remainingThisWeek)} جلسه تا تکمیل هدف هفتگی باقی مانده — با گرم‌کردن سه‌بعدی شروع کنید.`,
      en: `${remainingThisWeek} sessions left to close this week’s ring — prime up with 3D Warm-Up.`,
    };
  } else if (nextRank) {
    const gap = nextRank.minXp - totalXp;
    nextNudge = {
      fa: `هدف هفتگی تکمیل شد! فقط ${toFaDigits(gap)} امتیاز تجربه تا سطح ${nextRank.title.fa}.`,
      en: `Weekly ring closed! ${gap} XP away from ${nextRank.title.en} rank.`,
    };
  } else {
    nextNudge = {
      fa: 'در اوج آمادگی هستید — رکورد شخصی بعدی را هدف بگیرید.',
      en: 'At peak momentum — chase your next personal record.',
    };
  }

  return {
    totalXp,
    rank,
    nextRank,
    xpIntoLevel,
    xpSpanForLevel,
    levelProgressPct,
    totalSessions,
    totalWorkingSets,
    totalVolumeKg,
    totalPrs,
    completedWarmups,
    bestSessionStreakWeeks: weekStreak,
    momentumDays,
    badges,
    unlockedCount,
    nextNudge,
  };
}
