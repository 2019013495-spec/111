
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Vehicle, ExpenseRecord, RevenueRecord } from '../types';

interface DashboardProps {
  vehicles: Vehicle[];
  expenses: ExpenseRecord[];
  revenues: RevenueRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ vehicles, expenses, revenues }) => {
  const stats = useMemo(() => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
    const monthlyRevenues = revenues.filter(r => r.date.startsWith(currentMonth));

    const totalExpense = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalRevenue = monthlyRevenues.reduce((sum, r) => sum + r.amount, 0);

    return {
      totalVehicles: vehicles.length,
      totalExpense,
      totalRevenue,
      profit: totalRevenue - totalExpense,
      currentMonthLabel: new Date().toLocaleString('zh-CN', { month: 'long', year: 'numeric' })
    };
  }, [vehicles, expenses, revenues]);

  const pieData = useMemo(() => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
    const categories: Record<string, number> = {};
    monthlyExpenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
              <i className="fas fa-bus text-xl"></i>
            </div>
            <div>
              <p className="text-slate-500 text-sm">车辆总数</p>
              <h3 className="text-2xl font-bold text-slate-800">{stats.totalVehicles} 台</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
              <i className="fas fa-hand-holding-dollar text-xl"></i>
            </div>
            <div>
              <p className="text-slate-500 text-sm">{stats.currentMonthLabel} 总营收</p>
              <h3 className="text-2xl font-bold text-slate-800">¥ {stats.totalRevenue.toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
              <i className="fas fa-receipt text-xl"></i>
            </div>
            <div>
              <p className="text-slate-500 text-sm">{stats.currentMonthLabel} 总支出</p>
              <h3 className="text-2xl font-bold text-slate-800">¥ {stats.totalExpense.toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
              <i className="fas fa-wallet text-xl"></i>
            </div>
            <div>
              <p className="text-slate-500 text-sm">{stats.currentMonthLabel} 净利润</p>
              <h3 className="text-2xl font-bold text-slate-800">¥ {stats.profit.toLocaleString()}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Expenditure Breakdown - Now full width since AI card is removed */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <i className="fas fa-chart-bar text-blue-500"></i>
            本月支出分布
          </h3>
          <div className="h-96 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pieData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                    cursor={{fill: '#f8fafc'}}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                暂无当月数据，请先录入支出
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
