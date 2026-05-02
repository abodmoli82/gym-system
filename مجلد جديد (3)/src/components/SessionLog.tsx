import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Flame, Gem, TrendingUp, Clock, Activity } from 'lucide-react';
import { SystemData, DailyInputs } from '../types/ids';
import { logSession, saveData, calculateScore, getPunishment, getStreakBonus } from '../engine/gameEngine';
import Card from './ui/Card';

interface Props {
  data: SystemData;
  onDataChange: (d: SystemData) => void;
}

const defaultInputs: DailyInputs = {
  attended: false,
  late: false,
  completed: false,
  partial: false,
  cardio: false,
  abs: false,
  progress: false,
  note: '',
};

interface ToggleButtonProps {
  label: string;
  icon: React.ReactNode;
  value: boolean;
  onChange: (v: boolean) => void;
  activeColor?: string;
  disabled?: boolean;
}

const ToggleButton: React.FC<ToggleButtonProps> = ({ label, icon, value, onChange, activeColor = 'bg-green-600', disabled = false }) => (
  <button
    onClick={() => !disabled && onChange(!value)}
    disabled={disabled}
    className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 w-full
      ${value
        ? `${activeColor} border-transparent text-white shadow-lg scale-[1.02]`
        : 'bg-gray-800/60 border-white/10 text-gray-400 hover:border-white/20 hover:bg-gray-800'
      }
      ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
    `}
  >
    {icon}
    <span>{label}</span>
    {value && <CheckCircle size={14} className="ml-auto" />}
  </button>
);

interface ResultBannerProps {
  session: { score: number; punishment: string | null; bonusApplied: string | null; gems: number };
  motivation: string;
  playerName: string;
}

const ResultBanner: React.FC<ResultBannerProps> = ({ session, motivation, playerName }) => {
  const isGood = session.score >= 10;
  return (
    <div className={`rounded-2xl border p-5 space-y-3 animate-pulse-once
      ${isGood
        ? 'bg-green-950/40 border-green-500/40 shadow-[0_0_30px_rgba(34,197,94,0.2)]'
        : 'bg-red-950/40 border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="text-2xl font-black text-white">{playerName}</div>
        <div className={`text-3xl font-black ${isGood ? 'text-green-400' : 'text-red-400'}`}>
          {session.score > 0 ? '+' : ''}{session.score} نقطة
        </div>
      </div>

      {session.gems > 0 && (
        <div className="flex items-center gap-2 bg-purple-900/30 rounded-lg px-3 py-2">
          <Gem size={16} className="text-purple-400" />
          <span className="text-purple-300 font-semibold">+{session.gems} جوهرة 💎</span>
        </div>
      )}

      {session.bonusApplied && (
        <div className="bg-orange-900/30 border border-orange-500/30 rounded-lg px-3 py-2 text-orange-300 font-semibold">
          {session.bonusApplied}
        </div>
      )}

      {session.punishment && (
        <div className="bg-red-900/40 border border-red-500/40 rounded-lg px-3 py-2">
          <div className="text-red-400 font-bold flex items-center gap-2">
            <AlertTriangle size={16} />
            عقوبة مفروضة!
          </div>
          <div className="text-red-300 text-sm mt-1">{session.punishment}</div>
        </div>
      )}

      <div className={`rounded-lg px-3 py-2 text-sm font-medium ${isGood ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
        💬 {motivation}
      </div>
    </div>
  );
};

const SessionLog: React.FC<Props> = ({ data, onDataChange }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('abdulrahman');
  const [inputs, setInputs] = useState<DailyInputs>({ ...defaultInputs });
  const [result, setResult] = useState<{ session: ReturnType<typeof logSession>['session']; motivation: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const player = data.players[selectedPlayer];
  const alreadyLoggedToday = player?.history.some(h => h.date === today);

  const { score, gems } = calculateScore(inputs);
  const punishment = getPunishment(score);
  const streakBonus = getStreakBonus(inputs.attended ? (player?.streak ?? 0) + 1 : 0);
  const totalPreview = score + (streakBonus?.bonus ?? 0);

  const setInput = <K extends keyof DailyInputs>(key: K, value: DailyInputs[K]) => {
    setInputs(prev => {
      const next = { ...prev, [key]: value };
      // If not attended, reset everything else
      if (key === 'attended' && !value) {
        return { ...defaultInputs, attended: false, note: prev.note };
      }
      // completed and partial are mutually exclusive
      if (key === 'completed' && value) next.partial = false;
      if (key === 'partial' && value) next.completed = false;
      return next;
    });
  };

  const handleSubmit = () => {
    const { data: newData, session, motivation } = logSession(data, selectedPlayer, inputs);
    saveData(newData);
    onDataChange(newData);
    setResult({ session, motivation });
    setSubmitted(true);
  };

  const handleReset = () => {
    setInputs({ ...defaultInputs });
    setResult(null);
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white">📝 تسجيل جلسة يومية</h2>
        <p className="text-gray-400 text-sm mt-1">{today}</p>
      </div>

      {/* Player Selection */}
      <Card>
        <h3 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wider">اختر اللاعب</h3>
        <div className="flex gap-3">
          {Object.values(data.players).map(p => (
            <button
              key={p.id}
              onClick={() => { setSelectedPlayer(p.id); setResult(null); setSubmitted(false); }}
              className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all
                ${selectedPlayer === p.id
                  ? 'bg-red-600 border-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]'
                  : 'bg-gray-800/60 border-white/10 text-gray-400 hover:border-white/20'
                }`}
            >
              <div className="text-lg mb-1">{p.nameAr.split(' ')[0]}</div>
              <div className="text-xs opacity-70">{p.points} نقطة</div>
            </button>
          ))}
        </div>
      </Card>

      {!submitted ? (
        <>
          {/* Attendance */}
          <Card>
            <h3 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
              <Activity size={16} className="text-green-400" />
              الحضور
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <ToggleButton
                label="✅ حضرت اليوم"
                icon={<CheckCircle size={16} />}
                value={inputs.attended}
                onChange={v => setInput('attended', v)}
                activeColor="bg-green-600"
              />
              <ToggleButton
                label="⏰ تأخرت أكثر من 10 دق"
                icon={<Clock size={16} />}
                value={inputs.late}
                onChange={v => setInput('late', v)}
                activeColor="bg-yellow-600"
                disabled={!inputs.attended}
              />
            </div>
            {!inputs.attended && (
              <div className="mt-3 bg-red-950/40 border border-red-800/40 rounded-xl p-3 flex items-center gap-2">
                <XCircle size={16} className="text-red-400" />
                <span className="text-red-400 text-sm font-semibold">غياب = -15 نقطة + عقوبة فورية!</span>
              </div>
            )}
          </Card>

          {/* Performance */}
          <Card>
            <h3 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-400" />
              الأداء
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <ToggleButton
                label="💪 أكملت التمرين كاملاً"
                icon={<CheckCircle size={16} />}
                value={inputs.completed}
                onChange={v => setInput('completed', v)}
                activeColor="bg-blue-600"
                disabled={!inputs.attended}
              />
              <ToggleButton
                label="😐 تمرين ناقص"
                icon={<AlertTriangle size={16} />}
                value={inputs.partial}
                onChange={v => setInput('partial', v)}
                activeColor="bg-yellow-700"
                disabled={!inputs.attended}
              />
            </div>
          </Card>

          {/* Bonus Activities */}
          <Card>
            <h3 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
              <Gem size={16} className="text-purple-400" />
              الالتزام الإضافي (جواهر 💎)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ToggleButton
                label="🏃 كارديو إضافي (+5 💎)"
                icon={<Flame size={16} />}
                value={inputs.cardio}
                onChange={v => setInput('cardio', v)}
                activeColor="bg-orange-600"
                disabled={!inputs.attended}
              />
              <ToggleButton
                label="⬛ تمارين بطن/بلانك (+5 💎)"
                icon={<Activity size={16} />}
                value={inputs.abs}
                onChange={v => setInput('abs', v)}
                activeColor="bg-purple-600"
                disabled={!inputs.attended}
              />
              <ToggleButton
                label="📈 تقدم في الوزن (+10 💎)"
                icon={<TrendingUp size={16} />}
                value={inputs.progress}
                onChange={v => setInput('progress', v)}
                activeColor="bg-emerald-600"
                disabled={!inputs.attended}
              />
            </div>
          </Card>

          {/* Note */}
          <Card>
            <h3 className="text-gray-300 font-semibold mb-2 text-sm">ملاحظة (اختياري)</h3>
            <textarea
              value={inputs.note}
              onChange={e => setInput('note', e.target.value)}
              placeholder="اكتب أي ملاحظة عن الجلسة..."
              rows={2}
              className="w-full bg-gray-800/60 border border-white/10 rounded-xl px-4 py-3 text-white text-sm resize-none placeholder:text-gray-600 focus:outline-none focus:border-red-500/50 transition-colors"
            />
          </Card>

          {/* Score Preview */}
          <Card glow={totalPreview >= 10 ? 'green' : totalPreview >= 0 ? 'blue' : 'red'}>
            <h3 className="text-gray-300 font-semibold mb-3">معاينة النتيجة</h3>
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="text-center bg-gray-800/60 rounded-xl p-3">
                <div className={`text-2xl font-black ${totalPreview >= 10 ? 'text-green-400' : totalPreview >= 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {totalPreview > 0 ? '+' : ''}{totalPreview}
                </div>
                <div className="text-xs text-gray-500">نقاط اليوم</div>
              </div>
              <div className="text-center bg-gray-800/60 rounded-xl p-3">
                <div className="text-2xl font-black text-purple-400">{gems > 0 ? `+${gems}` : gems}</div>
                <div className="text-xs text-gray-500">جواهر 💎</div>
              </div>
              <div className="text-center bg-gray-800/60 rounded-xl p-3">
                <div className="text-2xl font-black text-orange-400">
                  {inputs.attended ? (player?.streak ?? 0) + 1 : 0}
                </div>
                <div className="text-xs text-gray-500">Streak 🔥</div>
              </div>
            </div>

            {streakBonus && (
              <div className="bg-orange-900/30 border border-orange-500/30 rounded-lg px-3 py-2 mb-3 text-orange-300 text-sm font-semibold">
                {streakBonus.message}
              </div>
            )}

            {punishment && (
              <div className="bg-red-900/30 border border-red-500/30 rounded-lg px-3 py-2 mb-3">
                <div className="text-red-400 font-bold text-sm">⚠️ ستُطبَّق عقوبة!</div>
                <div className="text-red-300 text-xs mt-1">{punishment}</div>
              </div>
            )}

            {alreadyLoggedToday && (
              <div className="bg-yellow-900/30 border border-yellow-600/30 rounded-lg px-3 py-2 mb-3 text-yellow-300 text-sm">
                ⚠️ سبق تسجيل اليوم لهذا اللاعب — سيتم الاستبدال
              </div>
            )}

            <button
              onClick={handleSubmit}
              className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-black text-lg rounded-xl transition-all shadow-lg hover:shadow-red-500/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              🔥 سجّل الجلسة
            </button>
          </Card>
        </>
      ) : (
        result && (
          <div className="space-y-4">
            <ResultBanner
              session={result.session}
              motivation={result.motivation}
              playerName={player?.nameAr ?? ''}
            />
            <button
              onClick={handleReset}
              className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-all border border-white/10"
            >
              تسجيل لاعب آخر
            </button>
          </div>
        )
      )}
    </div>
  );
};

export default SessionLog;
