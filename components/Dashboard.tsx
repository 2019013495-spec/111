
import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell, PieChart, Pie } from 'recharts';
import { Vehicle, ExpenseRecord, RevenueRecord } from '../types';
import { getFinancialAdvice } from '../geminiService';

interface DashboardProps {
  vehicles: Vehicle[];
  expenses: ExpenseRecord[];
  revenues: RevenueRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ vehicles, expenses, revenues }) => {
  const [aiAdvice, setAiAdvice] = useState<string>('正在分析数据并获取 AI 建议...');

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

  useEffect(() => {
    const fetchAdvice = async () => {
      const summary = {
        totalRevenue: stats.totalRevenue,
        totalExpense: stats.totalExpense,
        expenseBreakdown: pieData,
        vehicleCount: stats.totalVehicles
      };
      const advice = await getFinancialAdvice(summary);
      setAiAdvice(advice);
    };
    if (vehicles.length > 0) {
      fetchAdvice();
    } else {
      setAiAdvice("添加车辆并录入数据后，AI 将为您提供分析建议。");
    }
  }, [stats]);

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenditure Breakdown */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <i className="fas fa-chart-bar text-blue-500"></i>
            本月支出分布
          </h3>
          <div className="h-80 w-full">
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

        {/* AI Insight Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-2xl shadow-xl text-white">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <i className="fas fa-robot"></i>
            AI 财务分析
          </h3>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 min-h-[200px] whitespace-pre-wrap text-sm leading-relaxed">
            {aiAdvice}
          </div>
          <p className="text-[10px] text-indigo-200 mt-4 text-center">
            * 建议由 Gemini 3 Flash 生成，仅供参考
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
