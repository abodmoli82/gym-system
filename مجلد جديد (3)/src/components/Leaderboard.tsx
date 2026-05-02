import React from 'react';
import { Trophy, Flame, Gem, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { SystemData } from '../types/ids';
import { getLevel, getPlayerStats } from '../engine/gameEngine';
import Card from './ui/Card';
import Badge from './ui/Badge';

interface Props {
  data: SystemData;
}

const Leaderboard: React.FC<Props> = ({ data }) => {
  const players = Object.values(data.players).sort((a, b) => b.points - a.points);
  const today = new Date().toISOString().slice(0, 10);

  // Get last 7 dates that have any session
  const allDates = [...new Set(
    Object.values(data.players).flatMap(p => p.history.map(h => h.date))
  )].sort((a, b) => b.localeCompare(a)).slice(0, 10).reverse();

  const getDayName = (date: string) =>
    new Date(date).toLocaleDateString('ar-SA', { weekday: 'short', month: 'numeric', day: 'numeric' });

  const rankColors: Record<number, string> = {
    0: 'from-yellow-600/20 to-yellow-900/10 border-yellow-500/30',
    1: 'from-gray-500/20 to-gray-800/10 border-gray-500/20',
    2: 'from-orange-800/20 to-orange-900/10 border-orange-700/20',
  };

  const rankBadgeColors: Array<'yellow' | 'gray' | 'orange'> = ['yellow', 'gray', 'orange'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white flex items-center justify-center gap-2">
          <Trophy className="text-yellow-400" size={28} />
          لوحة المتصدرين
        </h2>
        <p className="text-gray-400 text-sm mt-1">التحديث: {today}</p>
      </div>

      {/* Podium Cards */}
      <div className="space-y-3">
        {players.map((player, rank) => {
          const lvl = getLevel(player.points);
          const stats = getPlayerStats(player);
          const todaySession = player.history.find(h => h.date === today);
          const lead = players[0].points - player.points;

          return (
            <div
              key={player.id}
              className={`bg-gradient-to-r ${rankColors[rank] ?? 'from-gray-800/20 to-gray-900/10 border-gray-700/20'} border rounded-2xl p-4 transition-all`}
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="text-center min-w-[50px]">
                  <div className="text-3xl">{['🥇', '🥈', '🥉'][rank] ?? `#${rank + 1}`}</div>
                  <div className="text-gray-500 text-xs">#{rank + 1}</div>
                </div>

                {/* Player Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-white font-bold text-lg">{player.nameAr}</h3>
                    <Badge color={rankBadgeColors[rank] ?? 'gray'}>{lvl.icon} {lvl.titleAr}</Badge>
                    {rank === 0 && <Badge color="yellow">👑 المتصدر</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <div className="flex items-center gap-1 text-sm">
                      <Flame size={14} className="text-orange-400" />
                      <span className="text-orange-400 font-semibold">{player.streak}</span>
                      <span className="text-gray-500">Streak</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Gem size={14} className="text-purple-400" />
                      <span className="text-purple-400 font-semibold">{player.gems}</span>
                      <span className="text-gray-500">جواهر</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Star size={14} className="text-blue-400" />
                      <span className="text-blue-400 font-semibold">{stats.attended}</span>
                      <span className="text-gray-500">يوم حضور</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <TrendingUp size={14} className="text-green-400" />
                      <span className="text-green-400 font-semibold">{stats.avgScore}</span>
                      <span className="text-gray-500">متوسط</span>
                    </div>
                  </div>
                </div>

                {/* Points */}
                <div className="text-right">
                  <div className={`text-4xl font-black ${rank === 0 ? 'text-yellow-400' : rank === 1 ? 'text-gray-300' : 'text-orange-600'}`}>
                    {player.points}
                  </div>
                  <div className="text-gray-500 text-xs">نقطة</div>
                  {rank > 0 && (
                    <div className="text-red-400 text-xs mt-1 flex items-center gap-1 justify-end">
                      <TrendingDown size={12} />
                      -{lead} خلف المتصدر
                    </div>
                  )}
                  {todaySession && (
                    <div className={`text-xs mt-1 font-bold ${todaySession.score >= 10 ? 'text-green-400' : 'text-red-400'}`}>
                      اليوم: {todaySession.score > 0 ? '+' : ''}{todaySession.score}
                    </div>
                  )}
                </div>
              </div>

              {/* Mini progress */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="bg-black/30 rounded-lg px-2 py-1.5 text-center">
                  <div className="text-green-400 font-bold">{stats.attended}</div>
                  <div className="text-gray-600">حضور</div>
                </div>
                <div className="bg-black/30 rounded-lg px-2 py-1.5 text-center">
                  <div className="text-red-400 font-bold">{stats.absent}</div>
                  <div className="text-gray-600">غياب</div>
                </div>
                <div className="bg-black/30 rounded-lg px-2 py-1.5 text-center">
                  <div className="text-red-400 font-bold">{player.walletContribution} ر</div>
                  <div className="text-gray-600">غرامات</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wallet */}
      <Card glow="gold" className="text-center">
        <div className="text-4xl mb-2">💰</div>
        <div className="text-4xl font-black text-yellow-400">{data.wallet} ر.س</div>
        <div className="text-gray-400 mt-1">صندوق الجوائز — ينتهي للفائز آخر الشهر</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {players.map(p => (
            <div key={p.id} className="bg-gray-800/60 rounded-lg px-3 py-2 text-sm">
              <span className="text-gray-400">{p.nameAr.split(' ')[0]}:</span>
              <span className="text-red-400 font-bold ml-2">{p.walletContribution} ر</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Daily Breakdown Table */}
      {allDates.length > 0 && (
        <Card>
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            📊 جدول النقاط اليومي
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-gray-400 text-right py-2 px-3 font-semibold">اليوم</th>
                  {players.map(p => (
                    <th key={p.id} className="text-gray-400 text-center py-2 px-4 font-semibold">
                      {p.nameAr.split(' ')[0]}
                    </th>
                  ))}
                  <th className="text-gray-400 text-center py-2 px-3 font-semibold">الفائز</th>
                </tr>
              </thead>
              <tbody>
                {allDates.map(date => {
                  const sessions = players.map(p => ({
                    player: p,
                    session: p.history.find(h => h.date === date),
                  }));
                  const maxScore = Math.max(...sessions.map(s => s.session?.score ?? -999));
                  const dayWinner = sessions.find(s => (s.session?.score ?? -999) === maxScore && maxScore > -999);
                  const dayName = getDayName(date);

                  return (
                    <tr key={date} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${date === today ? 'bg-red-950/10' : ''}`}>
                      <td className="py-2 px-3">
                        <div className="text-gray-300 text-xs">{dayName}</div>
                        {date === today && <span className="text-red-400 text-xs font-bold">اليوم</span>}
                      </td>
                      {sessions.map(({ player, session }) => (
                        <td key={player.id} className="py-2 px-4 text-center">
                          {session ? (
                            <div>
                              <span className={`font-bold ${session.score >= 20 ? 'text-green-400' : session.score >= 10 ? 'text-yellow-400' : 'text-red-400'}`}>
                                {session.score > 0 ? '+' : ''}{session.score}
                              </span>
                              {session.gems > 0 && (
                                <span className="text-purple-400 text-xs ml-1">💎{session.gems}</span>
                              )}
                              {session.punishment && <span className="text-red-500 ml-1">⚠️</span>}
                              {!session.attended && <span className="text-red-400 text-xs"> (غياب)</span>}
                            </div>
                          ) : (
                            <span className="text-gray-700">—</span>
                          )}
                        </td>
                      ))}
                      <td className="py-2 px-3 text-center">
                        {dayWinner && dayWinner.session ? (
                          <span className="text-yellow-400 font-semibold text-xs">
                            🏆 {dayWinner.player.nameAr.split(' ')[0]}
                          </span>
                        ) : (
                          <span className="text-gray-700 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/20">
                  <td className="py-3 px-3 text-gray-400 font-bold text-sm">المجموع</td>
                  {players.map(p => (
                    <td key={p.id} className="py-3 px-4 text-center font-black text-lg text-white">
                      {p.points}
                    </td>
                  ))}
                  <td className="py-3 px-3 text-center">
                    {players[0] && <span className="text-yellow-400 font-bold text-sm">🥇 {players[0].nameAr.split(' ')[0]}</span>}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Leaderboard;
