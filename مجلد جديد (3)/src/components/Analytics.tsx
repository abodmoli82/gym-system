import React, { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend, RadarChart, PolarGrid,
  PolarAngleAxis, Radar
} from 'recharts';
import { SystemData } from '../types/ids';
import { getPlayerStats, getChartData } from '../engine/gameEngine';
import Card from './ui/Card';

interface Props {
  data: SystemData;
}

const CustomTooltip: React.FC<{ active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-white/20 rounded-xl p-3 text-sm shadow-xl">
      <div className="text-gray-400 mb-2">{label}</div>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-300">{entry.name}:</span>
          <span className="text-white font-bold">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

const Analytics: React.FC<Props> = ({ data }) => {
  const [chartDays, setChartDays] = useState(14);
  const players = Object.values(data.players);

  const chartDataByPlayer = players.map(p => ({
    player: p,
    data: getChartData(p, chartDays),
    stats: getPlayerStats(p),
    color: p.id === 'abdulrahman' ? '#ef4444' : '#3b82f6',
  }));

  // Merged chart data (by date)
  const allDates = [...new Set(
    players.flatMap(p => getChartData(p, chartDays).map(d => d.date))
  )].sort();

  const mergedData = allDates.map(date => {
    const entry: Record<string, string | number> = { date };
    chartDataByPlayer.forEach(({ player, data: pd }) => {
      const found = pd.find(d => d.date === date);
      entry[player.nameAr.split(' ')[0]] = found?.score ?? 0;
      entry[`${player.nameAr.split(' ')[0]}_gems`] = found?.gems ?? 0;
    });
    return entry;
  });

  // Radar data
  const radarData = [
    { metric: 'حضور', ...Object.fromEntries(players.map(p => [p.nameAr.split(' ')[0], Math.round((getPlayerStats(p).attended / Math.max(p.history.length, 1)) * 100)])) },
    { metric: 'متوسط النقاط', ...Object.fromEntries(players.map(p => [p.nameAr.split(' ')[0], Math.min(100, Math.round((getPlayerStats(p).avgScore / 30) * 100))])) },
    { metric: 'Streak', ...Object.fromEntries(players.map(p => [p.nameAr.split(' ')[0], Math.min(100, getPlayerStats(p).maxStreak * 5)])) },
    { metric: 'جواهر', ...Object.fromEntries(players.map(p => [p.nameAr.split(' ')[0], Math.min(100, p.gems * 2)])) },
    { metric: 'لا عقوبات', ...Object.fromEntries(players.map(p => {
      const stats = getPlayerStats(p);
      const attendance = stats.total > 0 ? ((stats.total - stats.penaltyDays) / stats.total) * 100 : 100;
      return [p.nameAr.split(' ')[0], Math.round(attendance)];
    })) },
  ];

  const PLAYER_COLORS: Record<string, string> = {
    abdulrahman: '#ef4444',
    maher: '#3b82f6',
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white">📊 تحليل الأداء</h2>
        <p className="text-gray-400 text-sm mt-1">رسوم بيانية تفاعلية</p>
      </div>

      {/* Days Filter */}
      <div className="flex gap-2 justify-center">
        {[7, 14, 30].map(d => (
          <button
            key={d}
            onClick={() => setChartDays(d)}
            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all
              ${chartDays === d
                ? 'bg-red-600 border-red-500 text-white'
                : 'bg-gray-800/60 border-white/10 text-gray-400 hover:border-white/20'
              }`}
          >
            {d} يوم
          </button>
        ))}
      </div>

      {/* Stats Cards per player */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {chartDataByPlayer.map(({ player, stats }) => (
          <Card key={player.id} glow={player.id === 'abdulrahman' ? 'red' : 'blue'}>
            <h3 className="font-bold mb-3" style={{ color: PLAYER_COLORS[player.id] }}>
              {player.nameAr}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                { label: 'إجمالي النقاط', value: player.points, color: 'text-white' },
                { label: 'متوسط يومي', value: stats.avgScore, color: 'text-yellow-400' },
                { label: 'أيام حضور', value: stats.attended, color: 'text-green-400' },
                { label: 'أيام غياب', value: stats.absent, color: 'text-red-400' },
                { label: 'أطول Streak', value: stats.maxStreak, color: 'text-orange-400' },
                { label: 'عقوبات', value: stats.penaltyDays, color: 'text-red-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-800/40 rounded-lg px-3 py-2">
                  <div className={`text-lg font-black ${color}`}>{value}</div>
                  <div className="text-gray-500 text-xs">{label}</div>
                </div>
              ))}
            </div>
            {stats.bestDay && (
              <div className="mt-3 bg-green-900/20 border border-green-800/20 rounded-lg px-3 py-2 text-xs">
                <span className="text-gray-400">أفضل يوم: </span>
                <span className="text-green-400 font-bold">{stats.bestDay.date} (+{stats.bestDay.score})</span>
              </div>
            )}
            {stats.worstDay && (
              <div className="mt-2 bg-red-900/20 border border-red-800/20 rounded-lg px-3 py-2 text-xs">
                <span className="text-gray-400">أسوأ يوم: </span>
                <span className="text-red-400 font-bold">{stats.worstDay.date} ({stats.worstDay.score})</span>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Combined Line Chart */}
      {mergedData.length > 0 && (
        <Card>
          <h3 className="text-white font-bold mb-4">📈 تطور النقاط اليومية</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={mergedData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={10} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'حد العقوبة', fill: '#f59e0b', fontSize: 10 }} />
              <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
              {players.map(p => (
                <Line
                  key={p.id}
                  type="monotone"
                  dataKey={p.nameAr.split(' ')[0]}
                  stroke={PLAYER_COLORS[p.id]}
                  strokeWidth={2.5}
                  dot={{ fill: PLAYER_COLORS[p.id], r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Bar Chart - Scores */}
      {mergedData.length > 0 && (
        <Card>
          <h3 className="text-white font-bold mb-4">📊 مقارنة النقاط اليومية</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mergedData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
              {players.map(p => (
                <Bar
                  key={p.id}
                  dataKey={p.nameAr.split(' ')[0]}
                  fill={PLAYER_COLORS[p.id]}
                  radius={[4, 4, 0, 0]}
                  fillOpacity={0.8}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Radar Chart */}
      {players.some(p => p.history.length > 0) && (
        <Card>
          <h3 className="text-white font-bold mb-4">🕸️ تحليل الأداء الشامل</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1f2937" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              {players.map(p => (
                <Radar
                  key={p.id}
                  name={p.nameAr.split(' ')[0]}
                  dataKey={p.nameAr.split(' ')[0]}
                  stroke={PLAYER_COLORS[p.id]}
                  fill={PLAYER_COLORS[p.id]}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              ))}
              <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Streak Progress */}
      <Card>
        <h3 className="text-white font-bold mb-4">🔥 Streak History</h3>
        {players.map(p => {
          const streakData = getChartData(p, chartDays).map(d => ({ ...d, name: p.nameAr.split(' ')[0] }));
          if (streakData.length === 0) return (
            <div key={p.id} className="text-gray-600 text-sm">{p.nameAr.split(' ')[0]}: لا بيانات</div>
          );
          return (
            <div key={p.id} className="mb-4">
              <div className="text-sm font-semibold mb-2" style={{ color: PLAYER_COLORS[p.id] }}>
                {p.nameAr}
              </div>
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={streakData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="streak" fill={PLAYER_COLORS[p.id]} radius={[3, 3, 0, 0]} fillOpacity={0.7} name="Streak" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </Card>
    </div>
  );
};

export default Analytics;
