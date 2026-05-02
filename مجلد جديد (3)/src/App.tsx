import { useState, useEffect, useCallback } from 'react';
import { Settings } from 'lucide-react';
import { SystemData, TabType } from './types/ids';
import { loadData, saveData } from './engine/gameEngine';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import SessionLog from './components/SessionLog';
import Leaderboard from './components/Leaderboard';
import History from './components/History';
import Analytics from './components/Analytics';
import Challenges from './components/Challenges';
import Rules from './components/Rules';
import AdminPanel from './components/AdminPanel';

// Daily motivational quotes
const DAILY_QUOTES = [
  '"الألم مؤقت، الفخر أبدي" 🔥',
  '"لا تتوقف حين تتعب — توقف حين تنتهي" ⚡',
  '"كل يوم تكسل فيه هو يوم يتقدم فيه منافسك" 👊',
  '"الانضباط هو الحرية الحقيقية" 💪',
  '"جسمك يسمع كل شيء تقوله لعقلك" 🧠',
  '"لم يندم أحد على التمرين — فقط على تركه" 🏋️',
  '"البطل هو من يستمر وهو يشعر بالتعب" 🏆',
];

function App() {
  const [data, setData] = useState<SystemData>(() => loadData());
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [quote] = useState(() => DAILY_QUOTES[new Date().getDay() % DAILY_QUOTES.length]);
  const [showQuote, setShowQuote] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);

  // Auto-save whenever data changes
  useEffect(() => {
    saveData(data);
  }, [data]);

  const handleDataChange = useCallback((newData: SystemData) => {
    setData(newData);
  }, []);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':   return <Dashboard data={data} />;
      case 'log':         return <SessionLog data={data} onDataChange={handleDataChange} />;
      case 'leaderboard': return <Leaderboard data={data} />;
      case 'history':     return <History data={data} />;
      case 'analytics':   return <Analytics data={data} />;
      case 'challenges':  return <Challenges data={data} onDataChange={handleDataChange} />;
      case 'rules':       return <Rules />;
      default:            return <Dashboard data={data} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col md:flex-row" dir="rtl">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[500px] h-[500px] rounded-full bg-red-600/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[5%] w-[400px] h-[400px] rounded-full bg-blue-600/5 blur-[100px]" />
        <div className="absolute top-[40%] right-[30%] w-[300px] h-[300px] rounded-full bg-purple-600/3 blur-[80px]" />
      </div>

      {/* Admin Panel Modal */}
      {showAdmin && (
        <AdminPanel
          data={data}
          onDataChange={handleDataChange}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {/* Navigation */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Top Bar */}
        <div className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-red-500 font-black text-sm tracking-widest hidden sm:block">⚔️ IRON DISCIPLINE SYSTEM</span>
            <span className="text-red-500 font-black text-sm tracking-widest sm:hidden">⚔️ IDS</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs text-gray-500">اليوم</div>
              <div className="text-xs text-gray-300 font-semibold">
                {new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })}
              </div>
            </div>
            <div className="flex gap-2">
              {Object.values(data.players).sort((a, b) => b.points - a.points).map((p, i) => (
                <div
                  key={p.id}
                  className={`text-center px-2 py-1 rounded-lg text-xs font-bold border
                    ${i === 0 ? 'bg-yellow-900/30 border-yellow-700/30 text-yellow-400' : 'bg-gray-800/60 border-white/10 text-gray-400'}`}
                >
                  <div>{p.nameAr.split(' ')[0]}</div>
                  <div>{p.points}نق</div>
                </div>
              ))}
            </div>
            {/* Admin Button */}
            <button
              onClick={() => setShowAdmin(true)}
              className="p-2 rounded-lg bg-gray-800/60 border border-white/10 text-gray-500 hover:text-gray-300 hover:bg-gray-700/60 transition-all"
              title="لوحة الإدارة"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>

        {/* Quote Banner */}
        {showQuote && (
          <div className="mx-4 mt-4 bg-gradient-to-r from-red-950/40 to-orange-950/40 border border-red-900/30 rounded-xl px-4 py-3 flex items-center justify-between">
            <div className="text-sm text-orange-300 font-semibold flex-1">{quote}</div>
            <button
              onClick={() => setShowQuote(false)}
              className="text-gray-600 hover:text-gray-400 transition-colors ml-3 shrink-0 text-xl leading-none"
            >
              ×
            </button>
          </div>
        )}

        {/* Page Content */}
        <div className="px-4 py-4 pb-24 md:pb-6 max-w-4xl mx-auto">
          {renderTab()}
        </div>
      </main>
    </div>
  );
}

export default App;
