import React, { useState } from 'react';
import { Settings, Trash2, Download, Upload, RefreshCw, AlertTriangle } from 'lucide-react';
import { SystemData } from '../types/ids';
import { DEFAULT_DATA, saveData, resetMonthlyData, getMonthlyWinner } from '../engine/gameEngine';

interface Props {
  data: SystemData;
  onDataChange: (d: SystemData) => void;
  onClose: () => void;
}

const AdminPanel: React.FC<Props> = ({ data, onDataChange, onClose }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmMonthly, setConfirmMonthly] = useState(false);
  const [message, setMessage] = useState('');

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleExport = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IDS_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showMessage('✅ تم تصدير البيانات بنجاح!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string) as SystemData;
        saveData(imported);
        onDataChange(imported);
        showMessage('✅ تم استيراد البيانات بنجاح!');
      } catch {
        showMessage('❌ خطأ في قراءة الملف!');
      }
    };
    reader.readAsText(file);
  };

  const handleFullReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    const fresh = { ...DEFAULT_DATA };
    saveData(fresh);
    onDataChange(fresh);
    setConfirmReset(false);
    showMessage('🔄 تم إعادة تعيين النظام بالكامل!');
  };

  const handleMonthlyReset = () => {
    if (!confirmMonthly) {
      setConfirmMonthly(true);
      setTimeout(() => setConfirmMonthly(false), 5000);
      return;
    }
    const winner = getMonthlyWinner(data);
    const newData = resetMonthlyData(data);
    saveData(newData);
    onDataChange(newData);
    setConfirmMonthly(false);
    showMessage(`🏆 انتهى الشهر! الفائز: ${winner?.nameAr ?? 'لا أحد'} — تم إعادة تعيين النقاط!`);
  };

  const addWalletManually = (amount: number) => {
    const newData = { ...data, wallet: data.wallet + amount };
    saveData(newData);
    onDataChange(newData);
    showMessage(`💰 تمت إضافة ${amount} ريال للصندوق`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-white/10 rounded-2xl p-5 max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-black text-xl flex items-center gap-2">
            <Settings className="text-red-400" size={20} />
            لوحة الإدارة
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-2xl leading-none">×</button>
        </div>

        {message && (
          <div className="mb-4 bg-blue-900/40 border border-blue-700/30 rounded-xl p-3 text-blue-300 text-sm font-semibold">
            {message}
          </div>
        )}

        <div className="space-y-4">
          {/* Data Management */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">إدارة البيانات</h3>
            <div className="space-y-2">
              <button
                onClick={handleExport}
                className="w-full flex items-center gap-3 px-4 py-3 bg-blue-900/30 border border-blue-700/30 rounded-xl text-blue-300 hover:bg-blue-900/50 transition-all text-sm font-semibold"
              >
                <Download size={16} />
                تصدير البيانات (JSON)
              </button>
              <label className="w-full flex items-center gap-3 px-4 py-3 bg-green-900/30 border border-green-700/30 rounded-xl text-green-300 hover:bg-green-900/50 transition-all text-sm font-semibold cursor-pointer">
                <Upload size={16} />
                استيراد بيانات من ملف
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
              </label>
            </div>
          </div>

          {/* Wallet */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">الصندوق المالي</h3>
            <div className="bg-gray-800/40 rounded-xl p-3 mb-2">
              <div className="text-yellow-400 font-black text-xl">{data.wallet} ر.س</div>
              <div className="text-gray-500 text-xs">الرصيد الحالي</div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[500, 1000, 2000].map(amt => (
                <button
                  key={amt}
                  onClick={() => addWalletManually(amt)}
                  className="py-2 bg-yellow-900/30 border border-yellow-700/30 rounded-xl text-yellow-300 text-sm font-bold hover:bg-yellow-900/50 transition-all"
                >
                  +{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Reset */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">نهاية الشهر</h3>
            <button
              onClick={handleMonthlyReset}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
                ${confirmMonthly
                  ? 'bg-orange-600 border-orange-500 text-white animate-pulse'
                  : 'bg-orange-900/30 border border-orange-700/30 text-orange-300 hover:bg-orange-900/50'
                }`}
            >
              <RefreshCw size={16} />
              {confirmMonthly ? '⚠️ اضغط مرة أخرى للتأكيد!' : 'إعادة تعيين شهرية (يحفظ التاريخ)'}
            </button>
          </div>

          {/* Full Reset */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 text-red-400">منطقة الخطر</h3>
            <button
              onClick={handleFullReset}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
                ${confirmReset
                  ? 'bg-red-600 border-red-500 text-white animate-pulse'
                  : 'bg-red-900/30 border border-red-800/30 text-red-400 hover:bg-red-900/50'
                }`}
            >
              <Trash2 size={16} />
              {confirmReset ? '⚠️ اضغط مرة أخرى للتأكيد النهائي!' : 'مسح كل البيانات (إعادة تشغيل كاملة)'}
            </button>
            {confirmReset && (
              <div className="mt-2 flex items-center gap-2 text-red-400 text-xs">
                <AlertTriangle size={12} />
                هذا الإجراء لا يمكن التراجع عنه!
              </div>
            )}
          </div>

          {/* System Info */}
          <div className="bg-gray-800/30 border border-white/5 rounded-xl p-3">
            <div className="text-gray-500 text-xs space-y-1">
              <div>📅 آخر تحديث: {new Date(data.lastUpdated).toLocaleString('ar-SA')}</div>
              <div>💾 التخزين: localStorage (محلي)</div>
              <div>🔢 الإصدار: IDS v2.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
