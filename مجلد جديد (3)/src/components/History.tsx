import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Flame, Gem, ChevronDown, ChevronUp } from 'lucide-react';
import { SystemData, Session } from '../types/ids';
import Card from './ui/Card';
import Badge from './ui/Badge';

interface Props {
  data: SystemData;
}

const SessionRow: React.FC<{ session: Session }> = ({ session }) => {
  const [open, setOpen] = useState(false);
  const dayName = new Date(session.date).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const scoreColor = session.score >= 20 ? 'text-green-400' : session.score >= 10 ? 'text-yellow-400' : 'text-red-400';
  const scoreGlow = session.score >= 20 ? 'border-green-800/30 bg-green-950/10' : session.score >= 10 ? 'border-yellow-800/30 bg-yellow-950/10' : 'border-red-800/30 bg-red-950/10';

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${scoreGlow}`}>
      <button
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-3 text-right">
          <div className={`w-2 h-2 rounded-full ${session.attended ? 'bg-green-400' : 'bg-red-400'}`} />
          <div>
            <div className="text-gray-300 text-sm font-semibold">{dayName}</div>
            <div className="flex items-center gap-2 mt-0.5">
              {session.attended ? (
                <Badge color="green">✅ حضور</Badge>
              ) : (
                <Badge color="red">❌ غياب</Badge>
              )}
              {session.late && <Badge color="yellow">⏰ متأخر</Badge>}
              {session.punishment && <Badge color="red">⚠️ عقوبة</Badge>}
              {session.bonusApplied && <Badge color="orange">🔥 Streak!</Badge>}
              {session.gems > 0 && <Badge color="purple">💎 +{session.gems}</Badge>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-black ${scoreColor}`}>
            {session.score > 0 ? '+' : ''}{session.score}
          </div>
          {open ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-white/5 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 bg-gray-800/40 rounded-lg px-3 py-2">
              {session.attended ? <CheckCircle size={14} className="text-green-400" /> : <XCircle size={14} className="text-red-400" />}
              <span className="text-gray-400">الحضور:</span>
              <span className={session.attended ? 'text-green-400' : 'text-red-400'}>
                {session.attended ? 'حضر' : 'غائب'}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-gray-800/40 rounded-lg px-3 py-2">
              <Flame size={14} className="text-orange-400" />
              <span className="text-gray-400">Streak:</span>
              <span className="text-orange-400 font-bold">{session.streak} 🔥</span>
            </div>
            {session.attended && (
              <>
                <div className="flex items-center gap-2 bg-gray-800/40 rounded-lg px-3 py-2">
                  <span className="text-gray-400">التمرين:</span>
                  <span className={session.completed ? 'text-green-400' : session.partial ? 'text-yellow-400' : 'text-gray-500'}>
                    {session.completed ? '✅ مكتمل' : session.partial ? '⚡ ناقص' : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-gray-800/40 rounded-lg px-3 py-2">
                  <Gem size={14} className="text-purple-400" />
                  <span className="text-gray-400">جواهر:</span>
                  <span className="text-purple-400 font-bold">{session.gems > 0 ? `+${session.gems}` : '—'}</span>
                </div>
                {session.cardio && (
                  <div className="flex items-center gap-2 bg-orange-900/20 rounded-lg px-3 py-2">
                    <span className="text-orange-400">🏃 كارديو: +5 💎</span>
                  </div>
                )}
                {session.abs && (
                  <div className="flex items-center gap-2 bg-purple-900/20 rounded-lg px-3 py-2">
                    <span className="text-purple-400">⬛ بطن/بلانك: +5 💎</span>
                  </div>
                )}
                {session.progress && (
                  <div className="flex items-center gap-2 bg-emerald-900/20 rounded-lg px-3 py-2">
                    <span className="text-emerald-400">📈 تقدم وزن: +10 💎</span>
                  </div>
                )}
              </>
            )}
          </div>

          {session.bonusApplied && (
            <div className="bg-orange-900/30 border border-orange-700/30 rounded-lg px-3 py-2 text-orange-300 text-sm font-semibold">
              {session.bonusApplied}
            </div>
          )}

          {session.punishment && (
            <div className="bg-red-900/40 border border-red-700/30 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <AlertTriangle size={14} />
                عقوبة مطبقة
              </div>
              <div className="text-red-300 text-xs mt-1">{session.punishment}</div>
            </div>
          )}

          {session.note && (
            <div className="bg-blue-900/20 border border-blue-800/20 rounded-lg px-3 py-2">
              <span className="text-gray-400 text-xs">ملاحظة: </span>
              <span className="text-blue-300 text-sm">{session.note}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const History: React.FC<Props> = ({ data }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('abdulrahman');
  const player = data.players[selectedPlayer];
  const sortedHistory = [...(player?.history ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white">📜 السجل التاريخي الكامل</h2>
        <p className="text-gray-400 text-sm mt-1">كل يوم مسجل بالتفصيل</p>
      </div>

      {/* Player Tabs */}
      <div className="flex gap-3">
        {Object.values(data.players).map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedPlayer(p.id)}
            className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all
              ${selectedPlayer === p.id
                ? 'bg-red-600 border-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                : 'bg-gray-800/60 border-white/10 text-gray-400 hover:border-white/20'
              }`}
          >
            <div>{p.nameAr.split(' ')[0]}</div>
            <div className="text-xs opacity-70 mt-0.5">{p.history.length} جلسة</div>
          </button>
        ))}
      </div>

      {/* Summary */}
      {player && (
        <Card>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
            <div>
              <div className="text-2xl font-black text-white">{player.history.length}</div>
              <div className="text-gray-500">إجمالي الجلسات</div>
            </div>
            <div>
              <div className="text-2xl font-black text-green-400">
                {player.history.filter(h => h.attended).length}
              </div>
              <div className="text-gray-500">أيام الحضور</div>
            </div>
            <div>
              <div className="text-2xl font-black text-red-400">
                {player.history.filter(h => !h.attended).length}
              </div>
              <div className="text-gray-500">أيام الغياب</div>
            </div>
            <div>
              <div className="text-2xl font-black text-red-400">
                {player.history.filter(h => h.punishment).length}
              </div>
              <div className="text-gray-500">عقوبات</div>
            </div>
          </div>
        </Card>
      )}

      {/* Sessions List */}
      <div className="space-y-2">
        {sortedHistory.length === 0 ? (
          <Card className="text-center py-12">
            <div className="text-4xl mb-3">📭</div>
            <div className="text-gray-400">لا توجد جلسات مسجلة بعد</div>
            <div className="text-gray-600 text-sm mt-1">ابدأ بتسجيل أول جلسة!</div>
          </Card>
        ) : (
          sortedHistory.map((session, i) => (
            <SessionRow key={i} session={session} />
          ))
        )}
      </div>
    </div>
  );
};

export default History;
