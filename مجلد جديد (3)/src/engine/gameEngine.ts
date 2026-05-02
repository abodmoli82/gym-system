// ===== IRON DISCIPLINE SYSTEM - GAME ENGINE =====

import { Player, Session, SystemData, LevelInfo, DailyInputs, WeeklyChallenge } from '../types/ids';
import { format, getWeek } from 'date-fns';

// ── LEVELS ──────────────────────────────────────────────────────────────────
export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Beginner',    titleAr: 'مبتدئ',   minPoints: 0,    maxPoints: 99,   color: '#6b7280', icon: '🥉' },
  { level: 2, title: 'Fighter',     titleAr: 'مقاتل',   minPoints: 100,  maxPoints: 299,  color: '#3b82f6', icon: '⚔️' },
  { level: 3, title: 'Pro',         titleAr: 'محترف',   minPoints: 300,  maxPoints: 599,  color: '#8b5cf6', icon: '💜' },
  { level: 4, title: 'Beast',       titleAr: 'وحش',     minPoints: 600,  maxPoints: 999,  color: '#f97316', icon: '👹' },
  { level: 5, title: 'Legend',      titleAr: 'أسطورة',  minPoints: 1000, maxPoints: Infinity, color: '#ef4444', icon: '🔥' },
];

export const getLevel = (points: number): LevelInfo => {
  return LEVELS.find(l => points >= l.minPoints && points <= l.maxPoints) ?? LEVELS[0];
};

export const getLevelProgress = (points: number): number => {
  const lvl = getLevel(points);
  if (lvl.level === 5) return 100;
  const range = lvl.maxPoints - lvl.minPoints + 1;
  const current = points - lvl.minPoints;
  return Math.min(100, Math.round((current / range) * 100));
};

// ── SCORING ──────────────────────────────────────────────────────────────────
export const calculateScore = (inputs: DailyInputs): { score: number; gems: number } => {
  let score = 0;
  let gems = 0;

  if (inputs.attended) {
    score += 10;
    if (inputs.late) score -= 5;
  } else {
    score -= 15;
  }

  if (inputs.attended) {
    if (inputs.completed) score += 10;
    else if (inputs.partial) score -= 5;
  }

  if (inputs.attended) {
    if (inputs.cardio) gems += 5;
    if (inputs.abs) gems += 5;
    if (inputs.progress) gems += 10;
  }

  return { score, gems };
};

// ── STREAK BONUS ─────────────────────────────────────────────────────────────
export const getStreakBonus = (streak: number): { bonus: number; message: string } | null => {
  if (streak === 5)  return { bonus: 20,  message: '🔥 5 أيام متتالية! +20 نقطة' };
  if (streak === 10) return { bonus: 50,  message: '💥 10 أيام متتالية! +50 نقطة' };
  if (streak === 20) return { bonus: 100, message: '👑 20 يوم متتالي! +100 نقطة' };
  return null;
};

// ── PUNISHMENT ───────────────────────────────────────────────────────────────
export const getPunishment = (score: number): string | null => {
  if (score < 10) {
    return '⚠️ عقوبة: 100 Push-ups + 100 Squats + 3×1دق Plank + 500 ريال للصندوق';
  }
  return null;
};

// ── MOTIVATION ENGINE ─────────────────────────────────────────────────────────
const POSITIVE_MESSAGES = [
  '🔥 أنت وحش اليوم! استمر وما تقف!',
  '💪 عقلية الأبطال! هذا هو مستواك الحقيقي!',
  '⚡ كل تعب اليوم هو قوة الغد — واصل!',
  '🏆 لا أحد يوقفك إلا أنت — وأنت لم تتوقف اليوم!',
  '👊 رجل عازم — هذا ما نريده كل يوم!',
  '🚀 تقدمك اليوم يرعب منافسك غدًا!',
  '💎 الجواهر لا تُصنع بدون ضغط — أنت في الطريق!',
];

const WARNING_MESSAGES = [
  '😤 اليوم ضعيف — بكرا أقوى! اثبت نفسك.',
  '⚡ لا عذر! العقوبة جاهزة — هل أنت مستعد للتحمل؟',
  '🎯 يوم واحد ضعيف يكسر الـ Streak — هل تريد هذا؟',
  '💀 منافسك يشاهدك — لا تعطه فرصة!',
  '🔴 هذا اليوم سيسجَّل في التاريخ — تأكد أنك فخور به.',
  '⚠️ الفائز لا يأخذ يوم راحة من الالتزام!',
];

export const getMotivation = (score: number, _streak: number, playerName: string): string => {
  if (score >= 20) {
    return `يا ${playerName}، ` + POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)];
  }
  if (score >= 10) {
    return `يا ${playerName}، أداء معقول — لكنك قادر على أكثر! 💪`;
  }
  return `يا ${playerName}، ` + WARNING_MESSAGES[Math.floor(Math.random() * WARNING_MESSAGES.length)];
};

// ── DATA STORAGE ──────────────────────────────────────────────────────────────
const STORAGE_KEY = 'IDS_DATA_V2';

export const DEFAULT_DATA: SystemData = {
  players: {
    abdulrahman: {
      id: 'abdulrahman',
      name: 'Abdulrahman',
      nameAr: 'عبدالرحمن المليكي',
      points: 0,
      gems: 0,
      streak: 0,
      level: 1,
      history: [],
      penalties: 0,
      walletContribution: 0,
    },
    maher: {
      id: 'maher',
      name: 'Maher',
      nameAr: 'ماهر الجراش',
      points: 0,
      gems: 0,
      streak: 0,
      level: 1,
      history: [],
      penalties: 0,
      walletContribution: 0,
    },
  },
  wallet: 0,
  weeklyChallenge: null,
  lastUpdated: new Date().toISOString(),
  monthlyWinner: null,
};

export const loadData = (): SystemData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const parsed = JSON.parse(raw) as SystemData;
    // Merge to ensure new fields exist
    return {
      ...DEFAULT_DATA,
      ...parsed,
      players: {
        ...DEFAULT_DATA.players,
        ...parsed.players,
      },
    };
  } catch {
    return { ...DEFAULT_DATA };
  }
};

export const saveData = (data: SystemData): void => {
  data.lastUpdated = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// ── SESSION LOGGING ───────────────────────────────────────────────────────────
export const logSession = (
  data: SystemData,
  playerId: string,
  inputs: DailyInputs,
  dateStr?: string
): { data: SystemData; session: Session; motivation: string } => {
  const date = dateStr ?? format(new Date(), 'yyyy-MM-dd');
  const player = { ...data.players[playerId] };
  const { score, gems } = calculateScore(inputs);

  // Update streak
  let newStreak = player.streak;
  if (inputs.attended) {
    newStreak += 1;
  } else {
    newStreak = 0;
  }

  // Streak bonus
  const streakBonus = getStreakBonus(newStreak);
  const totalScore = score + (streakBonus?.bonus ?? 0);

  // Punishment
  const punishment = getPunishment(score);
  let walletAdd = 0;
  if (punishment) {
    walletAdd = 500;
    player.walletContribution += 500;
    player.penalties += 500;
  }

  const session: Session = {
    date,
    attended: inputs.attended,
    late: inputs.late,
    completed: inputs.completed,
    partial: inputs.partial,
    cardio: inputs.cardio,
    abs: inputs.abs,
    progress: inputs.progress,
    score: totalScore,
    streak: newStreak,
    punishment,
    bonusApplied: streakBonus?.message ?? null,
    note: inputs.note,
    gems,
  };

  // Check if already logged today — replace if so
  const existingIdx = player.history.findIndex(h => h.date === date);
  if (existingIdx >= 0) {
    // Revert old session effect
    const old = player.history[existingIdx];
    player.points -= old.score;
    player.gems -= old.gems;
    if (old.punishment) {
      player.walletContribution -= 500;
      player.penalties -= 500;
      walletAdd -= 500;
    }
    player.history[existingIdx] = session;
  } else {
    player.history.push(session);
  }

  // Sort history by date
  player.history.sort((a, b) => a.date.localeCompare(b.date));

  // Update totals
  player.points = Math.max(0, player.points + totalScore);
  player.gems = Math.max(0, player.gems + gems);
  player.streak = newStreak;
  player.level = getLevel(player.points).level;

  const newData: SystemData = {
    ...data,
    players: {
      ...data.players,
      [playerId]: player,
    },
    wallet: data.wallet + walletAdd,
  };

  const motivation = getMotivation(totalScore, newStreak, player.nameAr.split(' ')[0]);
  return { data: newData, session, motivation };
};

// ── WEEKLY CHALLENGE ──────────────────────────────────────────────────────────
export const getCurrentWeek = (): string => {
  const now = new Date();
  return `${format(now, 'yyyy')}-W${String(getWeek(now)).padStart(2, '0')}`;
};

export const CHALLENGE_TYPES = [
  { type: 'max_weight',      title: 'تحدي الوزن الأقصى 🏋️',         reward: '+50 نقطة أو إعفاء من عقوبة' },
  { type: 'max_attendance',  title: 'تحدي أكثر حضور 📅',             reward: '+50 نقطة أو إعفاء من عقوبة' },
  { type: 'best_performance', title: 'تحدي أفضل أداء ⚡',            reward: '+50 نقطة أو إعفاء من عقوبة' },
];

export const setWeeklyChallenge = (data: SystemData, type: string, title: string): SystemData => {
  const challenge: WeeklyChallenge = {
    id: crypto.randomUUID(),
    week: getCurrentWeek(),
    type: type as WeeklyChallenge['type'],
    title,
    winner: null,
    reward: '+50 نقطة أو إعفاء من عقوبة',
  };
  return { ...data, weeklyChallenge: challenge };
};

export const setChallengeWinner = (data: SystemData, playerId: string): SystemData => {
  if (!data.weeklyChallenge) return data;
  const player = { ...data.players[playerId] };
  player.points += 50;
  player.level = getLevel(player.points).level;
  return {
    ...data,
    weeklyChallenge: { ...data.weeklyChallenge, winner: playerId },
    players: { ...data.players, [playerId]: player },
  };
};

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
export const getPlayerStats = (player: Player) => {
  const history = player.history;
  const attended = history.filter(h => h.attended).length;
  const absent   = history.filter(h => !h.attended).length;
  const total    = history.length;
  const avgScore = total > 0 ? Math.round(history.reduce((s, h) => s + h.score, 0) / total) : 0;
  const bestDay  = [...history].sort((a, b) => b.score - a.score)[0] ?? null;
  const worstDay = [...history].sort((a, b) => a.score - b.score)[0] ?? null;
  const penaltyDays = history.filter(h => h.punishment).length;
  const maxStreak = Math.max(0, ...history.map(h => h.streak));
  return { attended, absent, total, avgScore, bestDay, worstDay, penaltyDays, maxStreak };
};

export const getChartData = (player: Player, days = 14) => {
  const sorted = [...player.history].sort((a, b) => a.date.localeCompare(b.date));
  const recent = sorted.slice(-days);
  return recent.map(s => ({
    date: s.date.slice(5), // MM-DD
    score: s.score,
    gems: s.gems,
    streak: s.streak,
  }));
};

// ── MONTHLY WINNER ────────────────────────────────────────────────────────────
export const getMonthlyWinner = (data: SystemData): Player | null => {
  const players = Object.values(data.players);
  if (players.length === 0) return null;
  return players.reduce((best, p) => (p.points > best.points ? p : best));
};

export const resetMonthlyData = (data: SystemData): SystemData => {
  const winner = getMonthlyWinner(data);
  const newData = { ...data, monthlyWinner: winner?.id ?? null };
  // Reset points/streak but keep history
  Object.keys(newData.players).forEach(pid => {
    newData.players[pid] = {
      ...newData.players[pid],
      points: 0,
      gems: 0,
      streak: 0,
      level: 1,
      walletContribution: 0,
    };
  });
  newData.wallet = 0;
  return newData;
};
