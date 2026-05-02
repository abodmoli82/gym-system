import React from 'react';
import { Flame, Trophy, Gem, Star, TrendingUp, AlertTriangle, Wallet } from 'lucide-react';
import { SystemData, Player } from '../types/ids';
import { getLevel, getLevelProgress, getPlayerStats, LEVELS } from '../engine/gameEngine';
import Card from './ui/Card';
import Badge from './ui/Badge';

interface Props {
  data: SystemData;
}

const PlayerCard: React.FC<{ player: Player; rank: number }> = ({ player, rank }) => {
  const lvl = getLevel(player.points);
  const progress = getLevelProgress(player.points);
  const stats = getPlayerStats(player);
  const nextLevel = LEVELS.find(l => l.level === lvl.level + 1);

  const glowMap = ['gold', 'orange', 'none'] as const;
  const rankEmoji = ['🥇', '🥈', '🥉'];

  return (
    <Card glow={glowMap[rank] ?? 'none'} className="flex-1 min-w-[280px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{rankEmoji[rank] ?? '🏅'}</div>
          <div>
            <h3 className="text-white font-bold text-lg leading-tight">{player.nameAr}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl">{lvl.icon}</span>
              <span className="text-sm font-semibold" style={{ color: lvl.color }}>{lvl.titleAr}</span>
              <Badge color={rank === 0 ? 'yellow' : 'blue'}>Lv.{lvl.level}</Badge>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black text-white">{player.points}</div>
          <div className="text-gray-400 text-xs">نقطة</div>
        </div>
      </div>

      {/* Level Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{lvl.titleAr}</span>
          <span>{nextLevel ? `${nextLevel.titleAr} (${nextLevel.minPoints})` : '🔥 الحد الأقصى!'}</span>
        </div>
        <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${progress}%`, backgroundColor: lvl.color }}
          />
        </div>
        <div className="text-right text-xs mt-1" style={{ color: lvl.color }}>{progress}%</div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-center">
          <Flame size={18} className="text-orange-400 mx-auto mb-1" />
          <div className="text-xl font-black text-orange-400">{player.streak}</div>
          <div className="text-xs text-gray-500">Streak 🔥</div>
        </div>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-center">
          <Gem size={18} className="text-purple-400 mx-auto mb-1" />
          <div className="text-xl font-black text-purple-400">{player.gems}</div>
          <div className="text-xs text-gray-500">جواهر 💎</div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
          <Star size={18} className="text-blue-400 mx-auto mb-1" />
          <div className="text-xl font-black text-blue-400">{stats.maxStreak}</div>
          <div className="text-xs text-gray-500">أطول Streak</div>
        </div>
      </div>

      {/* Mini Stats */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex items-center gap-2 bg-green-500/10 rounded-lg px-3 py-2">
          <TrendingUp size={14} className="text-green-400" />
          <span className="text-gray-400">حضور:</span>
          <span className="text-green-400 font-bold">{stats.attended} يوم</span>
        </div>
        <div className="flex items-center gap-2 bg-red-500/10 rounded-lg px-3 py-2">
          <AlertTriangle size={14} className="text-red-400" />
          <span className="text-gray-400">غياب:</span>
          <span className="text-red-400 font-bold">{stats.absent} يوم</span>
        </div>
        <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
          <span className="text-gray-400">متوسط يومي:</span>
          <span className="text-white font-bold">{stats.avgScore} نقطة</span>
        </div>
        <div className="flex items-center gap-2 bg-red-900/30 rounded-lg px-3 py-2">
          <span className="text-gray-400">عقوبات:</span>
          <span className="text-red-400 font-bold">{player.walletContribution} ر</span>
        </div>
      </div>
    </Card>
  );
};

const Dashboard: React.FC<Props> = ({ data }) => {
  const players = Object.values(data.players).sort((a, b) => b.points - a.points);
  const totalSessions = players.reduce((s, p) => s + p.history.length, 0);

  // Last 7 days summary
  const today = new Date();
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    return d.toISOString().slice(0, 10);
  }).reverse();

  return (
    <div className="space-y-6">
      {/* Title Banner */}
      <div className="text-center py-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-red-950/40 to-gray-900 border border-red-900/30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.08),transparent_70%)]" />
        <div className="relative">
          <h1 className="text-4xl font-black text-white tracking-widest">
            ⚔️ IRON DISCIPLINE SYSTEM
          </h1>
          <p className="text-red-400 font-bold mt-1 tracking-wider">🔥 لا عذر · لا تكاسل · لا تراجع 🔥</p>
        </div>
      </div>

      {/* Wallet & Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card glow="gold" className="text-center">
          <Wallet size={28} className="text-yellow-400 mx-auto mb-2" />
          <div className="text-3xl font-black text-yellow-400">{data.wallet}</div>
          <div className="text-yellow-300/70 text-sm">ريال في الصندوق 💰</div>
          <div className="text-gray-500 text-xs mt-1">يحصل عليه الفائز</div>
        </Card>
        <Card className="text-center">
          <Trophy size={28} className="text-orange-400 mx-auto mb-2" />
          <div className="text-3xl font-black text-orange-400">{totalSessions}</div>
          <div className="text-gray-400 text-sm">إجمالي الجلسات المسجلة</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl mb-1">🏆</div>
          <div className="text-xl font-black text-white">{players[0]?.nameAr.split(' ')[0] ?? '—'}</div>
          <div className="text-yellow-400 text-sm">المتصدر الحالي</div>
          <div className="text-gray-500 text-xs mt-1">{players[0]?.points ?? 0} نقطة</div>
        </Card>
      </div>

      {/* Player Cards */}
      <div className="flex flex-col lg:flex-row gap-4">
        {players.map((p, i) => (
          <PlayerCard key={p.id} player={p} rank={i} />
        ))}
      </div>

      {/* Weekly Challenge Banner */}
      {data.weeklyChallenge && (
        <Card glow="purple" className="text-center">
          <div className="text-2xl mb-2">⚡ تحدي الأسبوع</div>
          <h3 className="text-white text-xl font-bold">{data.weeklyChallenge.title}</h3>
          <p className="text-purple-400 mt-1">{data.weeklyChallenge.reward}</p>
          {data.weeklyChallenge.winner && (
            <div className="mt-2">
              <Badge color="yellow">🏆 الفائز: {data.players[data.weeklyChallenge.winner]?.nameAr}</Badge>
            </div>
          )}
        </Card>
      )}

      {/* Last 7 Days Mini Table */}
      <Card>
        <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
          📅 آخر 7 أيام
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-gray-400 text-right py-2 px-3">التاريخ</th>
                {players.map(p => (
                  <th key={p.id} className="text-gray-400 text-center py-2 px-3">
                    {p.nameAr.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {last7.map(date => {
                const dayName = new Date(date).toLocaleDateString('ar-SA', { weekday: 'long' });
                return (
                  <tr key={date} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-2 px-3 text-gray-400">
                      <div>{dayName}</div>
                      <div className="text-xs text-gray-600">{date}</div>
                    </td>
                    {players.map(p => {
                      const session = p.history.find(h => h.date === date);
                      if (!session) return (
                        <td key={p.id} className="py-2 px-3 text-center text-gray-700">—</td>
                      );
                      const color = session.score >= 20 ? 'text-green-400' :
                                    session.score >= 10 ? 'text-yellow-400' : 'text-red-400';
                      return (
                        <td key={p.id} className={`py-2 px-3 text-center font-bold ${color}`}>
                          {session.attended ? `${session.score > 0 ? '+' : ''}${session.score}` : '❌'}
                          {session.punishment && <span className="ml-1 text-red-500">⚠️</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Golden Rules */}
      <Card glow="red">
        <h2 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
          ⚖️ القوانين الذهبية
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            '❌ لا يوجد "مزاج"',
            '❌ لا يوجد "تعويض لاحق"',
            '⚠️ أي غياب = عقوبة فورًا',
            '📋 كل شيء يُسجل (شفافية كاملة)',
          ].map((rule, i) => (
            <div key={i} className="flex items-center gap-2 bg-red-950/30 border border-red-900/30 rounded-lg px-3 py-2">
              <span className="text-red-400 font-semibold text-sm">{rule}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
