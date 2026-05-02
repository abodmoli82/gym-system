import React from 'react';
import { LayoutDashboard, ClipboardList, Trophy, History, BarChart3, Target, BookOpen } from 'lucide-react';
import { TabType } from '../types/ids';

interface NavItem {
  tab: TabType;
  label: string;
  labelAr: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { tab: 'dashboard',   label: 'Home',       labelAr: 'الرئيسية',   icon: <LayoutDashboard size={20} /> },
  { tab: 'log',         label: 'Log',        labelAr: 'تسجيل',      icon: <ClipboardList size={20} /> },
  { tab: 'leaderboard', label: 'Rank',       labelAr: 'الترتيب',    icon: <Trophy size={20} /> },
  { tab: 'history',     label: 'History',    labelAr: 'السجل',      icon: <History size={20} /> },
  { tab: 'analytics',   label: 'Stats',      labelAr: 'إحصائيات',  icon: <BarChart3 size={20} /> },
  { tab: 'challenges',  label: 'Challenges', labelAr: 'تحديات',    icon: <Target size={20} /> },
  { tab: 'rules',       label: 'Rules',      labelAr: 'القواعد',    icon: <BookOpen size={20} /> },
];

interface Props {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const Navigation: React.FC<Props> = ({ activeTab, onTabChange }) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-56 shrink-0 bg-gray-950/80 border-r border-white/5 py-6 px-3 gap-1">
        {/* Logo */}
        <div className="text-center mb-6 px-2">
          <div className="text-2xl font-black text-white tracking-tight">⚔️ IDS</div>
          <div className="text-red-400 text-xs font-bold tracking-widest">IRON DISCIPLINE</div>
        </div>

        {NAV_ITEMS.map(item => (
          <button
            key={item.tab}
            onClick={() => onTabChange(item.tab)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all
              ${activeTab === item.tab
                ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/60'
              }`}
          >
            {item.icon}
            <span>{item.labelAr}</span>
          </button>
        ))}
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur-sm border-t border-white/10">
        <div className="flex items-center justify-around px-1 py-2">
          {NAV_ITEMS.map(item => (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all
                ${activeTab === item.tab
                  ? 'text-red-400'
                  : 'text-gray-600 hover:text-gray-400'
                }`}
            >
              {item.icon}
              <span className="text-[9px] font-semibold">{item.labelAr}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navigation;
