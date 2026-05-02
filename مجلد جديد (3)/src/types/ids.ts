// ===== IRON DISCIPLINE SYSTEM - TYPE DEFINITIONS =====

export interface Session {
  date: string; // YYYY-MM-DD
  attended: boolean;
  late: boolean;
  completed: boolean;
  partial: boolean;
  cardio: boolean;
  abs: boolean;
  progress: boolean;
  score: number;
  streak: number;
  punishment: string | null;
  bonusApplied: string | null;
  note: string;
  gems: number; // جواهر
}

export interface WeeklyChallenge {
  id: string;
  week: string; // "YYYY-WW"
  type: 'max_weight' | 'max_attendance' | 'best_performance';
  title: string;
  winner: string | null;
  reward: string;
}

export interface Player {
  id: string;
  name: string;
  nameAr: string;
  points: number;
  gems: number;
  streak: number;
  level: number;
  history: Session[];
  penalties: number; // total money penalties
  walletContribution: number; // money added to shared wallet
}

export interface SystemData {
  players: Record<string, Player>;
  wallet: number; // shared reward pool in SAR
  weeklyChallenge: WeeklyChallenge | null;
  lastUpdated: string;
  monthlyWinner: string | null;
}

export interface LevelInfo {
  level: number;
  title: string;
  titleAr: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  icon: string;
}

export interface DailyInputs {
  attended: boolean;
  late: boolean;
  completed: boolean;
  partial: boolean;
  cardio: boolean;
  abs: boolean;
  progress: boolean;
  note: string;
}

export type TabType = 'dashboard' | 'log' | 'leaderboard' | 'history' | 'challenges' | 'analytics' | 'rules';
