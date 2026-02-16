
import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Vehicle, 
  ExpenseRecord, 
  RevenueRecord, 
  ExpenseCategory 
} from './types';
import Dashboard from './components/Dashboard';
import VehicleList from './components/VehicleList';
import DailyLogs from './components/DailyLogs';
import Reports from './components/Reports';

const App: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('busflow_vehicles');
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    const saved = localStorage.getItem('busflow_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [revenues, setRevenues] = useState<RevenueRecord[]>(() => {
    const saved = localStorage.getItem('busflow_revenues');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('busflow_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('busflow_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('busflow_revenues', JSON.stringify(revenues));
  }, [revenues]);

  const location = useLocation();

  const navItems = [
    { path: '/', label: '概览', icon: 'fa-chart-pie' },
    { path: '/vehicles', label: '车辆管理', icon: 'fa-bus' },
    { path: '/logs', label: '记账录入', icon: 'fa-pen-to-square' },
    { path: '/reports', label: '月度统计', icon: 'fa-file-invoice-dollar' },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-bus-alt text-blue-400"></i>
            BusFlow
          </h1>
          <p className="text-xs text-slate-400 mt-1 italic">大巴公司记账小助手</p>
        </div>
        <nav className="mt-4 px-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                location.pathname === item.path
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            {navItems.find(item => item.path === location.pathname)?.label || '我的助手'}
          </h2>
          <div className="flex items-center gap-4">
          </div>
        </header>

        <div className="p-4 md:p-8">
          <Routes>
            <Route path="/" element={
              <Dashboard 
                vehicles={vehicles} 
                expenses={expenses} 
                revenues={revenues} 
              />
            } />
            <Route path="/vehicles" element={
              <VehicleList 
                vehicles={vehicles} 
                setVehicles={setVehicles} 
              />
            } />
            <Route path="/logs" element={
              <DailyLogs 
                vehicles={vehicles} 
                expenses={expenses} 
                setExpenses={setExpenses}
                revenues={revenues}
                setRevenues={setRevenues}
              />
            } />
            <Route path="/reports" element={
              <Reports 
                vehicles={vehicles}
                expenses={expenses} 
                revenues={revenues} 
              />
            } />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default App;
