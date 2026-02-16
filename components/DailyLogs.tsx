
import React, { useState } from 'react';
import { Vehicle, ExpenseRecord, RevenueRecord, ExpenseCategory } from '../types';

interface DailyLogsProps {
  vehicles: Vehicle[];
  expenses: ExpenseRecord[];
  setExpenses: React.Dispatch<React.SetStateAction<ExpenseRecord[]>>;
  revenues: RevenueRecord[];
  setRevenues: React.Dispatch<React.SetStateAction<RevenueRecord[]>>;
}

const DailyLogs: React.FC<DailyLogsProps> = ({ vehicles, expenses, setExpenses, revenues, setRevenues }) => {
  const [activeTab, setActiveTab] = useState<'expense' | 'revenue'>('expense');
  const [vehicleId, setVehicleId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.FUEL);
  const [note, setNote] = useState('');
  
  // 编辑状态
  const [editingId, setEditingId] = useState<string | null>(null);

  // 类别对应的图标映射
  const categoryIcons: Record<ExpenseCategory, string> = {
    [ExpenseCategory.FUEL]: 'fa-gas-pump',
    [ExpenseCategory.ETC]: 'fa-id-card',
    [ExpenseCategory.MAINTENANCE]: 'fa-screwdriver-wrench',
    [ExpenseCategory.INSPECTION]: 'fa-clipboard-check',
    [ExpenseCategory.OTHER]: 'fa-ellipsis'
  };

  const handleSave = () => {
    if (!vehicleId || !amount) {
      alert("请选择车辆并填写金额");
      return;
    }

    const numericAmount = parseFloat(amount);

    if (editingId) {
      // 执行更新逻辑
      if (activeTab === 'expense') {
        setExpenses(prev => prev.map(exp => exp.id === editingId ? {
          ...exp, vehicleId, amount: numericAmount, date, category, note
        } : exp));
      } else {
        setRevenues(prev => prev.map(rev => rev.id === editingId ? {
          ...rev, vehicleId, amount: numericAmount, date, note
        } : rev));
      }
      alert("修改已保存");
    } else {
      // 执行新增逻辑
      if (activeTab === 'expense') {
        const newExp: ExpenseRecord = {
          id: Date.now().toString(),
          vehicleId,
          amount: numericAmount,
          date,
          category,
          note
        };
        setExpenses([newExp, ...expenses]);
      } else {
        const newRev: RevenueRecord = {
          id: Date.now().toString(),
          vehicleId,
          amount: numericAmount,
          date,
          note
        };
        setRevenues([newRev, ...revenues]);
      }
      alert("账目录入成功！");
    }

    clearForm();
  };

  const clearForm = () => {
    setEditingId(null);
    setAmount('');
    setNote('');
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    setVehicleId(record.vehicleId);
    setAmount(record.amount.toString());
    setDate(record.date);
    setNote(record.note || '');
    
    if (record.category === '营收') {
      setActiveTab('revenue');
    } else {
      setActiveTab('expense');
      setCategory(record.category as ExpenseCategory);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string, isRevenue: boolean) => {
    if (window.confirm("确定要删除这条账目记录吗？")) {
      if (isRevenue) {
        setRevenues(prev => prev.filter(r => r.id !== id));
      } else {
        setExpenses(prev => prev.filter(e => e.id !== id));
      }
    }
  };

  const getVehicleName = (id: string) => vehicles.find(v => v.id === id)?.plateNumber || '未知车辆';

  const allLogs = [
    ...expenses.map(e => ({ ...e, isRevenue: false })),
    ...revenues.map(r => ({ ...r, category: '营收', isRevenue: true }))
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-32">
      <div className={`bg-white rounded-3xl shadow-sm border ${editingId ? 'border-amber-400 ring-2 ring-amber-100' : 'border-slate-200'} overflow-hidden transition-all`}>
        {editingId && (
          <div className="bg-amber-400 text-white px-6 py-2 text-xs font-bold flex justify-between items-center">
            <span><i className="fas fa-edit mr-2"></i> 正在修改现有记录</span>
            <button onClick={clearForm} className="bg-white/20 hover:bg-white/30 px-2 py-1 rounded transition-colors">取消修改</button>
          </div>
        )}
        
        <div className="flex border-b border-slate-100">
          <button 
            disabled={!!editingId}
            onClick={() => setActiveTab('expense')}
            className={`flex-1 py-5 font-bold transition-all ${activeTab === 'expense' ? 'text-blue-600 bg-blue-50/50 border-b-2 border-blue-600' : 'text-slate-400 hover:bg-slate-50'} ${editingId ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <i className="fas fa-minus-circle mr-2"></i>
            支出录入
          </button>
          <button 
            disabled={!!editingId}
            onClick={() => setActiveTab('revenue')}
            className={`flex-1 py-5 font-bold transition-all ${activeTab === 'revenue' ? 'text-green-600 bg-green-50/50 border-b-2 border-green-600' : 'text-slate-400 hover:bg-slate-50'} ${editingId ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <i className="fas fa-plus-circle mr-2"></i>
            营收录入
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 bg-blue-50/30 p-5 rounded-2xl border border-blue-100 shadow-sm">
              <label className="block text-xs font-black text-blue-600 mb-3 uppercase tracking-widest">
                <i className="fas fa-calendar-day mr-2"></i> 选择业务日期
              </label>
              <div className="relative">
                <input 
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-4 text-2xl font-black text-slate-800 focus:ring-4 focus:ring-blue-500/20 outline-none cursor-pointer shadow-sm appearance-none"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-blue-500">
                  <i className="fas fa-calendar-check text-xl"></i>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">对应车辆</label>
              <select 
                value={vehicleId}
                onChange={e => setVehicleId(e.target.value)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none"
              >
                <option value="">-- 请选择车辆 --</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.plateNumber} ({v.driverName})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">发生金额 (元)</label>
              <input 
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none"
              />
            </div>

            {activeTab === 'expense' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-3">费用具体类别 (点击选择)</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {Object.values(ExpenseCategory).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`py-3 px-2 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                        category === cat 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 scale-[1.05] z-10' 
                        : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:bg-blue-50/30'
                      }`}
                    >
                      <i className={`fas ${categoryIcons[cat]} text-lg`}></i>
                      <span className="text-[11px] font-black">{cat}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">备注</label>
            <textarea 
              rows={2}
              placeholder="点击输入相关信息..."
              value={note}
              onChange={e => setNote(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none resize-none"
            />
          </div>
          
          <div className="flex gap-4">
            {editingId && (
              <button 
                type="button"
                onClick={clearForm}
                className="flex-1 py-5 bg-slate-100 text-slate-600 text-lg font-black rounded-2xl hover:bg-slate-200 transition-all"
              >
                取消
              </button>
            )}
            <button 
              type="button"
              onClick={handleSave}
              className={`flex-[2] py-5 text-white text-lg font-black rounded-2xl shadow-2xl transition-all active:scale-[0.97] hover:brightness-110 ${
                activeTab === 'expense' ? 'bg-blue-600 shadow-blue-200' : 'bg-green-600 shadow-green-200'
              }`}
            >
              {editingId ? '确认保存修改' : '确认提交并入账'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-lg font-bold text-slate-800 flex justify-between items-center px-1">
          <div className="flex items-center gap-2">
            <i className="fas fa-clock-rotate-left text-slate-400"></i>
            最近三十条记录
          </div>
        </h4>
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-widest sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-black">类型 / 日期</th>
                  <th className="px-6 py-4 font-black">归属车辆</th>
                  <th className="px-6 py-4 text-right font-black">金额</th>
                  <th className="px-6 py-4 text-center font-black">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allLogs.slice(0, 30).map((record: any) => (
                  <tr key={record.id} className={`hover:bg-slate-50/80 transition-colors ${editingId === record.id ? 'bg-amber-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-black uppercase mb-0.5 flex items-center gap-1 ${record.isRevenue ? 'text-green-600' : 'text-blue-600'}`}>
                          {!record.isRevenue && <i className={`fas ${categoryIcons[record.category as ExpenseCategory]} text-[8px]`}></i>}
                          {record.category}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{record.date}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-900 font-bold">{getVehicleName(record.vehicleId)}</p>
                      {record.note && <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{record.note}</p>}
                    </td>
                    <td className={`px-6 py-4 text-sm font-black text-right ${record.isRevenue ? 'text-green-600' : 'text-slate-800'}`}>
                      {record.isRevenue ? '+' : '-'}¥{record.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleEdit(record)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                          title="编辑"
                        >
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        <button 
                          onClick={() => handleDelete(record.id, record.isRevenue)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                          title="删除"
                        >
                          <i className="fas fa-trash-can text-xs"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {allLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      暂无账目流水
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyLogs;
