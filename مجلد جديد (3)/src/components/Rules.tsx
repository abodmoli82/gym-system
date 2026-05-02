import React from 'react';
import { Shield, Zap, Star, Gem, TrendingUp, Award } from 'lucide-react';
import { LEVELS } from '../engine/gameEngine';
import Card from './ui/Card';
import Badge from './ui/Badge';

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string; color?: string }> = ({ icon, title, color = 'text-white' }) => (
  <h3 className={`font-bold text-lg mb-4 flex items-center gap-2 ${color}`}>
    {icon}
    {title}
  </h3>
);

const Rules: React.FC = () => {
  const pointsRules = [
    { category: '✅ الحضور', items: [
      { label: 'حضور في الوقت', points: '+10', color: 'green' as const },
      { label: 'تأخير أكثر من 10 دقائق', points: '-5', color: 'yellow' as const },
      { label: 'غياب', points: '-15', color: 'red' as const },
    ]},
    { category: '💪 الأداء', items: [
      { label: 'إكمال التمرين كامل', points: '+10', color: 'green' as const },
      { label: 'تمرين ناقص', points: '-5', color: 'yellow' as const },
      { label: 'أداء ضعيف / تضييع وقت', points: '0', color: 'gray' as const },
    ]},
    { category: '🔥 الالتزام الإضافي (جواهر)', items: [
      { label: 'كارديو إضافي', points: '+5 💎', color: 'orange' as const },
      { label: 'تمارين بطن/بلانك', points: '+5 💎', color: 'orange' as const },
      { label: 'زيادة وزن أو تقدم', points: '+10 💎', color: 'purple' as const },
    ]},
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white flex items-center justify-center gap-2">
          <Shield className="text-red-400" size={28} />
          دستور النظام
        </h2>
        <p className="text-gray-400 text-sm mt-1">القواعد والقوانين الكاملة للـ IDS</p>
      </div>

      {/* Points System */}
      <Card glow="blue">
        <SectionTitle icon={<Star className="text-blue-400" size={18} />} title="نظام النقاط (Points Engine)" color="text-blue-400" />
        <div className="space-y-4">
          {pointsRules.map((section, si) => (
            <div key={si}>
              <div className="text-gray-300 font-semibold mb-2 text-sm">{section.category}</div>
              <div className="space-y-2">
                {section.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-gray-800/40 rounded-xl px-4 py-2.5">
                    <span className="text-gray-300 text-sm">{item.label}</span>
                    <Badge color={item.color}>{item.points}</Badge>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Punishment System */}
      <Card glow="red">
        <SectionTitle icon={<Zap className="text-red-400" size={18} />} title="نظام العقوبات (Punishment System)" color="text-red-400" />
        <div className="bg-red-950/30 border border-red-900/30 rounded-xl p-3 mb-4">
          <div className="text-red-400 font-bold text-sm">⚡ يُفعَّل تلقائيًا عند النتيجة أقل من 10 نقاط</div>
        </div>
        <div className="space-y-3">
          {[
            {
              type: '🏋️ بدنية',
              items: ['100 Push-ups', '100 Squats', '1 دقيقة Plank × 3'],
              bg: 'bg-orange-950/20 border-orange-900/20',
            },
            {
              type: '💰 مالية',
              items: ['1000–2000 ريال حسب الاتفاق', '500 ريال للصندوق المشترك'],
              bg: 'bg-red-950/20 border-red-900/20',
            },
            {
              type: '😈 نفسية',
              items: ['شراء وجبة للآخر (حبتي بيض)', '500 ريال توضع في الصندوق للفائز', 'تصوير فيديو "أنا تكاسلت اليوم"'],
              bg: 'bg-purple-950/20 border-purple-900/20',
            },
          ].map((cat, i) => (
            <div key={i} className={`border rounded-xl p-3 ${cat.bg}`}>
              <div className="text-white font-semibold mb-2">{cat.type}</div>
              <ul className="space-y-1">
                {cat.items.map((item, j) => (
                  <li key={j} className="text-gray-400 text-sm flex items-start gap-2">
                    <span className="text-red-500 mt-0.5">▸</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      {/* Streak System */}
      <Card glow="orange">
        <SectionTitle icon={<span className="text-xl">🔥</span>} title="نظام السلسلة (Streak System)" color="text-orange-400" />
        <div className="space-y-3">
          <div className="bg-gray-800/40 rounded-xl p-3">
            <div className="text-gray-300 text-sm space-y-1">
              <div>✅ كل يوم حضور = +1 Streak</div>
              <div>❌ أي غياب = تصفير الـ Streak كاملاً</div>
            </div>
          </div>
          <div className="text-gray-400 text-sm font-semibold mb-2">مكافآت الـ Streak:</div>
          {[
            { days: '5 أيام', bonus: '+20 نقطة', icon: '🔥' },
            { days: '10 أيام', bonus: '+50 نقطة', icon: '💥' },
            { days: '20 يوم', bonus: '+100 نقطة', icon: '👑' },
          ].map((s, i) => (
            <div key={i} className="flex items-center justify-between bg-orange-950/20 border border-orange-900/20 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <span>{s.icon}</span>
                <span className="text-orange-300 font-semibold">{s.days} متتالية</span>
              </div>
              <Badge color="orange">{s.bonus}</Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Level System */}
      <Card glow="purple">
        <SectionTitle icon={<TrendingUp className="text-purple-400" size={18} />} title="نظام المستويات (Level System)" color="text-purple-400" />
        <div className="space-y-2">
          {LEVELS.map(lvl => (
            <div key={lvl.level} className="flex items-center justify-between rounded-xl px-4 py-3 border" style={{ backgroundColor: `${lvl.color}15`, borderColor: `${lvl.color}30` }}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{lvl.icon}</span>
                <div>
                  <div className="font-bold" style={{ color: lvl.color }}>Level {lvl.level} — {lvl.titleAr}</div>
                  <div className="text-gray-500 text-xs">{lvl.title}</div>
                </div>
              </div>
              <div className="text-right">
                <Badge color={lvl.level === 5 ? 'red' : lvl.level === 4 ? 'orange' : lvl.level === 3 ? 'purple' : lvl.level === 2 ? 'blue' : 'gray'}>
                  {lvl.minPoints}{lvl.maxPoints < Infinity ? `–${lvl.maxPoints}` : '+'} نقطة
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Weekly Challenges */}
      <Card glow="blue">
        <SectionTitle icon={<Award className="text-blue-400" size={18} />} title="التحديات الأسبوعية" color="text-blue-400" />
        <div className="space-y-2">
          {[
            '🏋️ تحدي: أكثر واحد يرفع وزن',
            '📅 تحدي: أكثر حضور',
            '⚡ تحدي: أفضل أداء',
          ].map((c, i) => (
            <div key={i} className="bg-blue-950/20 border border-blue-900/20 rounded-xl px-4 py-2.5 text-blue-300 text-sm">
              {c}
            </div>
          ))}
          <div className="bg-yellow-900/20 border border-yellow-800/20 rounded-xl px-4 py-3 mt-3">
            <div className="text-yellow-400 font-semibold text-sm mb-1">🎁 الجائزة للفائز:</div>
            <div className="text-gray-300 text-sm">+50 نقطة أو إعفاء كامل من عقوبة</div>
          </div>
        </div>
      </Card>

      {/* Monthly Rewards */}
      <Card glow="gold">
        <SectionTitle icon={<span className="text-xl">🏆</span>} title="المكافآت الشهرية" color="text-yellow-400" />
        <div className="space-y-3">
          {[
            {
              rank: '🥇 المركز الأول',
              title: 'ملك الالتزام 👑',
              rewards: ['كامل صندوق الجوائز', 'لقب "ملك الالتزام"', 'ملابس رياضية / وجبة كبيرة'],
              color: 'bg-yellow-900/20 border-yellow-700/30 text-yellow-300',
            },
            {
              rank: '🥈 المركز الثاني',
              title: 'لاعب محترم',
              rewards: ['جائزة بسيطة', 'إعفاء من العقوبة الكبيرة'],
              color: 'bg-gray-700/20 border-gray-600/30 text-gray-300',
            },
            {
              rank: '💀 المركز الأخير',
              title: 'عقوبة كبيرة',
              rewards: ['دفع مبلغ مالي', 'تحدي بدني قوي', 'شراء وجبة للفائز'],
              color: 'bg-red-900/20 border-red-800/30 text-red-300',
            },
          ].map((r, i) => (
            <div key={i} className={`border rounded-xl p-3 ${r.color}`}>
              <div className="font-bold mb-1">{r.rank} — {r.title}</div>
              <ul className="space-y-0.5">
                {r.rewards.map((rw, j) => (
                  <li key={j} className="text-sm opacity-80">• {rw}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      {/* Gems System */}
      <Card glow="purple">
        <SectionTitle icon={<Gem className="text-purple-400" size={18} />} title="نظام الجواهر 💎" color="text-purple-400" />
        <div className="bg-purple-950/20 border border-purple-900/20 rounded-xl p-4">
          <div className="text-gray-300 text-sm space-y-2">
            <div>💎 الجواهر تُجمع من الأنشطة الإضافية (كارديو، بطن، تقدم)</div>
            <div>💎 تُحسب في نهاية الشهر كمكافأة إضافية</div>
            <div>💎 اللاعب الأكثر جواهر يحصل على مكافأة خاصة</div>
          </div>
        </div>
      </Card>

      {/* Golden Rules */}
      <Card glow="red">
        <SectionTitle icon={<Shield className="text-red-400" size={18} />} title="القوانين الذهبية (Non-Negotiable)" color="text-red-400" />
        <div className="space-y-2">
          {[
            { text: 'لا يوجد "مزاج" أو أعذار', icon: '❌' },
            { text: 'لا يوجد "تعويض لاحق"', icon: '❌' },
            { text: 'أي غياب = عقوبة فورًا بدون استثناء', icon: '⚠️' },
            { text: 'كل شيء يُسجل (شفافية كاملة)', icon: '📋' },
            { text: 'القوانين لا تُغيَّر إلا باتفاق مشترك', icon: '🤝' },
          ].map((rule, i) => (
            <div key={i} className="flex items-center gap-3 bg-red-950/20 border border-red-900/20 rounded-xl px-4 py-3">
              <span className="text-xl">{rule.icon}</span>
              <span className="text-red-300 font-semibold text-sm">{rule.text}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Rules;
