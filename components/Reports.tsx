
import React, { useMemo, useState } from 'react';
import { ExpenseRecord, RevenueRecord, ExpenseCategory, Vehicle } from '../types';

interface ReportsProps {
  vehicles: Vehicle[];
  expenses: ExpenseRecord[];
  revenues: RevenueRecord[];
}

interface VehicleStats {
  vehicle: Vehicle;
  revenue: number;
  expenses: Record<ExpenseCategory, number>;
  totalExpense: number;
  profit: number;
}

const Reports: React.FC<ReportsProps> = ({ vehicles, expenses, revenues }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const reportData = useMemo(() => {
    const filterFn = (r: {date: string}) => r.date.startsWith(selectedMonth);
    const monthExps = expenses.filter(filterFn);
    const monthRevs = revenues.filter(filterFn);

    const totalRevenue = monthRevs.reduce((s, r) => s + r.amount, 0);
    const totalExpense = monthExps.reduce((s, e) => s + e.amount, 0);

    const vehicleStatsMap: Record<string, VehicleStats> = {};

    vehicles.forEach(v => {
      vehicleStatsMap[v.id] = {
        vehicle: v,
        revenue: 0,
        expenses: {
          [ExpenseCategory.FUEL]: 0,
          [ExpenseCategory.ETC]: 0,
          [ExpenseCategory.MAINTENANCE]: 0,
          [ExpenseCategory.INSPECTION]: 0,
          [ExpenseCategory.OTHER]: 0,
        },
        totalExpense: 0,
        profit: 0
      };
    });

    monthRevs.forEach(r => {
      if (vehicleStatsMap[r.vehicleId]) {
        vehicleStatsMap[r.vehicleId].revenue += r.amount;
      }
    });

    monthExps.forEach(e => {
      if (vehicleStatsMap[e.vehicleId]) {
        vehicleStatsMap[e.vehicleId].expenses[e.category] += e.amount;
        vehicleStatsMap[e.vehicleId].totalExpense += e.amount;
      }
    });

    Object.values(vehicleStatsMap).forEach(stat => {
      stat.profit = stat.revenue - stat.totalExpense;
    });

    const categoryTotals = monthExps.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    return {
      vehicleStatsList: Object.values(vehicleStatsMap).sort((a, b) => b.profit - a.profit),
      totalRevenue,
      totalExpense,
      totalProfit: totalRevenue - totalExpense,
      categoryTotals,
      monthExps,
      monthRevs
    };
  }, [selectedMonth, expenses, revenues, vehicles]);

  const exportCSV = () => {
    // 辅助函数：安全转义 CSV 字段（加引号防止逗号错位）
    const esc = (val: any) => `"${(val || '').toString().replace(/"/g, '""')}"`;

    const sections: string[][] = [];

    // --- 第一部分：月度财务总览 ---
    sections.push([`"${selectedMonth} 月度财务总表"`]);
    sections.push(['总营收', '总支出', '净利润']);
    sections.push([
      reportData.totalRevenue.toString(),
      reportData.totalExpense.toString(),
      reportData.totalProfit.toString()
    ]);
    sections.push([]); // 空行分隔

    // --- 第二部分：单车盈亏汇总表 ---
    sections.push(['"--- 单车经营统计汇总 ---"']);
    sections.push(['车牌号', '责任司机', '总营收', '油费支出', 'ETC支出', '维修支出', '车检支出', '其他支出', '支出合计', '单车净利润']);
    
    reportData.vehicleStatsList.forEach(s => {
      sections.push([
        esc(s.vehicle.plateNumber),
        esc(s.vehicle.driverName),
        s.revenue.toString(),
        s.expenses[ExpenseCategory.FUEL].toString(),
        s.expenses[ExpenseCategory.ETC].toString(),
        s.expenses[ExpenseCategory.MAINTENANCE].toString(),
        s.expenses[ExpenseCategory.INSPECTION].toString(),
        s.expenses[ExpenseCategory.OTHER].toString(),
        s.totalExpense.toString(),
        s.profit.toString()
      ]);
    });
    sections.push([]); // 空行分隔

    // --- 第三部分：财务流水明细账 ---
    sections.push(['"--- 财务记账流水明细 ---"']);
    sections.push(['发生日期', '对应车辆', '记账类型', '具体分类', '金额', '备注说明']);
    
    const logs: any[] = [];
    reportData.monthRevs.forEach(r => {
      const v = vehicles.find(veh => veh.id === r.vehicleId);
      logs.push({
        date: r.date,
        plate: v?.plateNumber || '未知',
        type: '营收',
        cat: '-',
        amt: r.amount,
        note: r.note
      });
    });
    reportData.monthExps.forEach(e => {
      const v = vehicles.find(veh => veh.id === e.vehicleId);
      logs.push({
        date: e.date,
        plate: v?.plateNumber || '未知',
        type: '支出',
        cat: e.category,
        amt: e.amount,
        note: e.note
      });
    });

    // 按日期从早到晚排序
    logs.sort((a, b) => a.date.localeCompare(b.date));

    logs.forEach(l => {
      sections.push([
        esc(l.date),
        esc(l.plate),
        esc(l.type),
        esc(l.cat),
        l.amt.toString(),
        esc(l.note)
      ]);
    });

    // 转换为 CSV 字符串
    const csvContent = sections.map(row => row.join(",")).join("\n");
    
    // 带 BOM 下载（防止中文乱码）
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `财务账单_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between bg-white p-6 rounded-3xl shadow-sm border border-slate-100 gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">月度经营核算</h3>
          <p className="text-slate-500 text-sm">{selectedMonth} 经营状况分析</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input 
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="px-4 py-2 bg-slate-100 border-0 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
          />
          <button 
            onClick={exportCSV}
            className="px-6 py-2 bg-slate-900 text-white rounded-xl hover:bg-black transition-all shadow-lg flex items-center gap-2 active:scale-95"
          >
            <i className="fas fa-file-excel"></i>
            下载导出账单 (CSV)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <i className="fas fa-sack-dollar text-6xl text-green-600"></i>
          </div>
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">月度总营收</p>
          <h2 className="text-4xl font-black text-green-600">¥{reportData.totalRevenue.toLocaleString()}</h2>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <i className="fas fa-receipt text-6xl text-red-600"></i>
          </div>
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">月度总成本</p>
          <h2 className="text-4xl font-black text-red-500">¥{reportData.totalExpense.toLocaleString()}</h2>
        </div>
        <div className={`p-8 rounded-3xl border shadow-sm relative overflow-hidden group transition-colors ${reportData.totalProfit >= 0 ? 'bg-blue-600 text-white border-blue-600' : 'bg-red-600 text-white border-red-600'}`}>
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <i className="fas fa-chart-line text-6xl"></i>
          </div>
          <p className="text-white/60 text-xs font-black uppercase tracking-widest mb-2">月度净利润</p>
          <h2 className="text-4xl font-black">¥{reportData.totalProfit.toLocaleString()}</h2>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h4 className="font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-bus text-blue-500"></i>
            单车利润核算明细
          </h4>
          <span className="text-xs text-slate-400">按利润由高到低排序</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-wider">
                <th className="px-6 py-4">车辆 / 司机</th>
                <th className="px-6 py-4 text-right">营收</th>
                <th className="px-6 py-4 text-right">支出合计</th>
                <th className="px-6 py-4 text-center">主要支出结构 (油/ETC/修/检)</th>
                <th className="px-6 py-4 text-right">净利润</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.vehicleStatsList.map(stat => (
                <tr key={stat.vehicle.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900">{stat.vehicle.plateNumber}</span>
                      <span className="text-xs text-slate-400">{stat.vehicle.driverName || '未指定'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right font-bold text-green-600 text-sm">
                    ¥{stat.revenue.toLocaleString()}
                  </td>
                  <td className="px-6 py-5 text-right font-bold text-red-500 text-sm">
                    ¥{stat.totalExpense.toLocaleString()}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center gap-1">
                      {[
                        { val: stat.expenses[ExpenseCategory.FUEL], color: 'bg-orange-500', label: '油' },
                        { val: stat.expenses[ExpenseCategory.ETC], color: 'bg-blue-500', label: 'E' },
                        { val: stat.expenses[ExpenseCategory.MAINTENANCE], color: 'bg-purple-500', label: '修' },
                        { val: stat.expenses[ExpenseCategory.INSPECTION], color: 'bg-indigo-500', label: '检' }
                      ].map((item, idx) => (
                        <div 
                          key={idx} 
                          title={`${item.label}: ¥${item.val}`}
                          className="flex flex-col items-center gap-1"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100">
                            <div 
                              className={`w-1.5 rounded-full ${item.color}`} 
                              style={{ height: `${Math.min((item.val / (stat.totalExpense || 1)) * 100, 100)}%`, minHeight: item.val > 0 ? '4px' : '0' }}
                            ></div>
                          </div>
                          <span className="text-[8px] text-slate-400 font-bold">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className={`px-6 py-5 text-right font-black ${stat.profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    ¥{stat.profit.toLocaleString()}
                  </td>
                </tr>
              ))}
              {reportData.vehicleStatsList.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                    该月份无任何车辆经营数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h4 className="font-bold text-slate-800">全车队成本构成</h4>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {Object.values(ExpenseCategory).map(cat => {
              const amount = reportData.categoryTotals[cat] || 0;
              const percent = (amount / (reportData.totalExpense || 1)) * 100;
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-slate-500">{cat}</span>
                    <span className="text-sm font-black text-slate-900">¥{amount.toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all duration-700"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 text-right">{percent.toFixed(1)}%</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
