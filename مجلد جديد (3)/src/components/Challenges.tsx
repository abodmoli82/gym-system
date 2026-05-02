import React, { useState } from 'react';
import { Trophy, Zap, Star, CheckCircle } from 'lucide-react';
import { SystemData } from '../types/ids';
import { setWeeklyChallenge, setChallengeWinner, saveData, CHALLENGE_TYPES, getCurrentWeek } from '../engine/gameEngine';
import Card from './ui/Card';
import Badge from './ui/Badge';

interface Props {
  data: SystemData;
  onDataChange: (d: SystemData) => void;
}

const Challenges: React.FC<Props> = ({ data, onDataChange }) => {
  const [selectedType, setSelectedType] = useState(CHALLENGE_TYPES[0].type);
  const [winnerSelected, setWinnerSelected] = useState('');
  const [message, setMessage] = useState('');

  const currentWeek = getCurrentWeek();
  const hasActiveChallenge = data.weeklyChallenge && data.weeklyChallenge.week === currentWeek;
  const players = Object.values(data.players);

  const handleSetChallenge = () => {
    const ct = CHALLENGE_TYPES.find(c => c.type === selectedType)!;
    const newData = setWeeklyChallenge(data, ct.type, ct.title);
    saveData(newData);
    onDataChange(newData);
    setMessage('✅ تم تحديد تحدي الأسبوع!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleSetWinner = () => {
    if (!winnerSelected) return;
    const newData = setChallengeWinner(data, winnerSelected);
    saveData(newData);
    onDataChange(newData);
    setMessage(`🏆 تم تعيين ${data.players[winnerSelected]?.nameAr} فائزًا! (+50 نقطة)`);
    setTimeout(() => setMessage(''), 4000);
  };

  // Monthly info
  const sortedPlayers = [...players].sort((a, b) => b.points - a.points);
  const monthlyLeader = sortedPlayers[0];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white flex items-center justify-center gap-2">
          <Zap className="text-yellow-400" size={28} />
          التحديات والمكافآت
        </h2>
      </div>

      {message && (
        <div className="bg-green-900/40 border border-green-500/40 rounded-xl p-4 text-center text-green-300 font-bold animate-bounce">
          {message}
        </div>
      )}

      {/* Weekly Challenge */}
      <Card glow="purple">
        <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
          ⚡ تحدي الأسبوع الحالي
          <Badge color="purple">{currentWeek}</Badge>
        </h3>

        {hasActiveChallenge ? (
          <div className="space-y-4">
            <div className="bg-purple-900/30 border border-purple-500/30 rounded-xl p-4">
              <div className="text-xl font-black text-white">{data.weeklyChallenge!.title}</div>
              <div className="text-purple-300 mt-1">{data.weeklyChallenge!.reward}</div>
            </div>

            {data.weeklyChallenge!.winner ? (
              <div className="bg-yellow-900/30 border border-yellow-500/30 rounded-xl p-4 text-center">
                <div className="text-2xl">🏆</div>
                <div className="text-yellow-400 font-black text-lg mt-1">
                  الفائز: {data.players[data.weeklyChallenge!.winner]?.nameAr}
                </div>
                <div className="text-gray-400 text-sm">+50 نقطة تمت إضافتها</div>
              </div>
            ) : (
              <div>
                <p className="text-gray-400 text-sm mb-3">تحديد الفائز:</p>
                <div className="flex gap-3 mb-3">
                  {players.map(p => (
                    <button
                      key={p.id}
                      onClick={() => setWinnerSelected(p.id)}
                      className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all
                        ${winnerSelected === p.id
                          ? 'bg-yellow-600 border-yellow-500 text-white'
                          : 'bg-gray-800/60 border-white/10 text-gray-400 hover:border-white/20'
                        }`}
                    >
                      {p.nameAr.split(' ')[0]}
                      <div className="text-xs opacity-70">{p.points} نقطة</div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleSetWinner}
                  disabled={!winnerSelected}
                  className="w-full py-3 bg-gradient-to-r from-yellow-600 to-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-xl transition-all hover:scale-[1.02]"
                >
                  🏆 تعيين الفائز
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-400 text-sm">اختر نوع التحدي لهذا الأسبوع:</p>
            <div className="space-y-2">
              {CHALLENGE_TYPES.map(ct => (
                <button
                  key={ct.type}
                  onClick={() => setSelectedType(ct.type)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-right transition-all
                    ${selectedType === ct.type
                      ? 'bg-purple-900/40 border-purple-500/40 text-white'
                      : 'bg-gray-800/40 border-white/10 text-gray-400 hover:border-white/20'
                    }`}
                >
                  {selectedType === ct.type && <CheckCircle size={16} className="text-purple-400 shrink-0" />}
                  <div>
                    <div className="font-semibold">{ct.title}</div>
                    <div className="text-xs text-gray-500">{ct.reward}</div>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={handleSetChallenge}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-black rounded-xl transition-all hover:scale-[1.02]"
            >
              ⚡ تفعيل التحدي
            </button>
          </div>
        )}
      </Card>

      {/* Monthly Leaderboard */}
      <Card glow="gold">
        <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
          <Trophy className="text-yellow-400" size={20} />
          المكافآت الشهرية
        </h3>
        <div className="space-y-3 mb-4">
          {sortedPlayers.map((player, i) => (
            <div key={player.id} className={`flex items-center justify-between p-3 rounded-xl border
              ${i === 0 ? 'bg-yellow-900/20 border-yellow-700/30' : 'bg-gray-800/30 border-white/10'}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{['🥇', '🥈', '🥉'][i]}</span>
                <div>
                  <div className="text-white font-bold">{player.nameAr}</div>
                  <div className="text-gray-500 text-xs">{player.gems} جوهرة</div>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-black ${i === 0 ? 'text-yellow-400' : 'text-gray-300'}`}>
                  {player.points}
                </div>
                <div className="text-gray-500 text-xs">نقطة</div>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Rewards Description */}
        <div className="space-y-2">
          <div className="bg-yellow-900/20 border border-yellow-700/20 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🥇</span>
              <span className="text-yellow-400 font-bold">المركز الأول</span>
              {monthlyLeader && <Badge color="yellow">{monthlyLeader.nameAr.split(' ')[0]}</Badge>}
            </div>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>✅ كامل صندوق الجوائز ({data.wallet} ريال)</li>
              <li>✅ لقب "ملك الالتزام" 👑</li>
              <li>✅ جائزة رياضية / وجبة كبيرة</li>
            </ul>
          </div>
          <div className="bg-gray-800/30 border border-white/10 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🥈</span>
              <span className="text-gray-300 font-bold">المركز الثاني</span>
            </div>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>✅ جائزة بسيطة</li>
              <li>✅ إعفاء من العقوبة الكبيرة</li>
            </ul>
          </div>
          <div className="bg-red-900/20 border border-red-800/20 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">💀</span>
              <span className="text-red-400 font-bold">المركز الأخير (الخاسر)</span>
            </div>
            <ul className="text-sm text-red-300 space-y-1">
              <li>❌ تحدي بدني كبير</li>
              <li>❌ شراء وجبة للفائز</li>
              <li>❌ تصوير فيديو "أنا تكاسلت"</li>
            </ul>
          </div>
        </div>

        {/* Wallet display */}
        <div className="mt-4 bg-black/40 rounded-xl p-4 text-center border border-yellow-800/30">
          <div className="text-3xl font-black text-yellow-400">{data.wallet} ر.س</div>
          <div className="text-gray-400 text-sm">صندوق الجوائز الحالي</div>
        </div>
      </Card>

      {/* Punishment Reminders */}
      <Card glow="red">
        <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
          <Star size={18} className="text-red-400" />
          نظام العقوبات
        </h3>
        <div className="space-y-3">
          <div>
            <div className="text-red-400 font-semibold mb-2">⚠️ يُطبَّق عند النتيجة أقل من 10 نقاط:</div>
            <div className="space-y-2">
              {[
                { icon: '🏋️', title: 'عقوبة بدنية', desc: '100 Push-ups + 100 Squats + 3×1 دق Plank' },
                { icon: '💰', title: 'عقوبة مالية', desc: '500 ريال للصندوق المشترك' },
                { icon: '😈', title: 'عقوبة نفسية', desc: 'شراء وجبة للآخر (بيضتان) أو تصوير فيديو "تكاسلت اليوم"' },
              ].map((p, i) => (
                <div key={i} className="flex items-start gap-3 bg-red-950/20 border border-red-900/20 rounded-xl px-3 py-2">
                  <span className="text-xl">{p.icon}</span>
                  <div>
                    <div className="text-red-300 font-semibold text-sm">{p.title}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-orange-400 font-semibold mb-2">🔥 مكافآت Streak:</div>
            <div className="space-y-2">
              {[
                { streak: '5 أيام', bonus: '+20 نقطة' },
                { streak: '10 أيام', bonus: '+50 نقطة' },
                { streak: '20 يوم', bonus: '+100 نقطة' },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between bg-orange-950/20 border border-orange-900/20 rounded-xl px-3 py-2">
                  <span className="text-orange-300 font-semibold">🔥 {s.streak} متتالية</span>
                  <Badge color="orange">{s.bonus}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Challenges;
