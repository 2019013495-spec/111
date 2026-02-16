
import React, { useState } from 'react';
import { Vehicle } from '../types';

interface VehicleListProps {
  vehicles: Vehicle[];
  setVehicles: React.Dispatch<React.SetStateAction<Vehicle[]>>;
}

const VehicleList: React.FC<VehicleListProps> = ({ vehicles, setVehicles }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState<string | null>(null);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    plateNumber: '',
    etcNumber: '',
    driverName: ''
  });

  const resetForm = () => {
    setFormData({ plateNumber: '', etcNumber: '', driverName: '' });
    setEditingVehicleId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (vehicle: Vehicle) => {
    setFormData({ ...vehicle });
    setEditingVehicleId(vehicle.id);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.plateNumber || !formData.etcNumber) {
      alert("车牌号和ETC卡号不能为空");
      return;
    }

    if (editingVehicleId) {
      // 修改逻辑
      setVehicles(prev => prev.map(v => v.id === editingVehicleId ? { ...v, ...formData } as Vehicle : v));
    } else {
      // 新增逻辑
      const newVehicle: Vehicle = {
        id: "v_" + Date.now().toString(),
        plateNumber: formData.plateNumber!,
        etcNumber: formData.etcNumber!,
        driverName: formData.driverName || '未指定',
      };
      setVehicles(prev => [...prev, newVehicle]);
    }
    
    setIsModalOpen(false);
    resetForm();
  };

  const confirmDelete = () => {
    if (isDeleteConfirmOpen) {
      // 使用函数式更新确保操作的是最新状态
      setVehicles(prev => prev.filter(v => v.id !== isDeleteConfirmOpen));
      setIsDeleteConfirmOpen(null);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">车队档案</h3>
          <p className="text-slate-500 text-sm">管理您的营运车辆（共 {vehicles.length} 辆）</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl transition-all shadow-lg flex items-center gap-2 active:scale-95"
        >
          <i className="fas fa-plus"></i>
          新增车辆
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {vehicles.map(vehicle => (
          <div 
            key={vehicle.id} 
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 relative group transition-shadow hover:shadow-md"
          >
            {/* 改进后的操作按钮组 - 确保在顶层 */}
            <div className="absolute top-4 right-4 flex gap-3 z-[10]">
              <button 
                type="button"
                onClick={() => handleOpenEdit(vehicle)}
                className="w-9 h-9 flex items-center justify-center text-blue-500 bg-blue-50 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm"
                title="编辑资料"
              >
                <i className="fas fa-pen-to-square text-sm pointer-events-none"></i>
              </button>
              <button 
                type="button"
                onClick={() => setIsDeleteConfirmOpen(vehicle.id)} 
                className="w-9 h-9 flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                title="删除车辆"
              >
                <i className="fas fa-trash-can text-sm pointer-events-none"></i>
              </button>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 border border-slate-100">
                <i className="fas fa-bus text-2xl"></i>
              </div>
              <div className="flex-1 pr-20">
                <h4 className="text-xl font-bold text-slate-900 leading-none mb-2">{vehicle.plateNumber}</h4>
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-bold">
                    {vehicle.driverName}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-50">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ETC 卡号</span>
                <span className="font-mono text-slate-700 font-bold text-sm tracking-tight">{vehicle.etcNumber}</span>
              </div>
            </div>
          </div>
        ))}

        {vehicles.length === 0 && (
          <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-bus-simple text-3xl text-slate-300"></i>
            </div>
            <p className="text-slate-500 font-bold">目前还没有车辆档案</p>
            <p className="text-slate-400 text-sm mt-1">点击右上角“新增车辆”开始管理</p>
          </div>
        )}
      </div>

      {/* 车辆详情录入/修改 弹窗 - 极高 z-index */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl my-auto">
            <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <i className={`fas ${editingVehicleId ? 'fa-edit' : 'fa-plus'}`}></i>
              </div>
              {editingVehicleId ? '修改车辆信息' : '录入车辆基本信息'}
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">车牌号</label>
                <input 
                  autoFocus
                  placeholder="请输入车牌号"
                  value={formData.plateNumber}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none transition-all block"
                  onChange={e => setFormData({...formData, plateNumber: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">ETC 卡号</label>
                <input 
                  placeholder="请输入ETC卡号"
                  value={formData.etcNumber}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none transition-all block"
                  onChange={e => setFormData({...formData, etcNumber: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">责任司机</label>
                <input 
                  placeholder="填写司机姓名"
                  value={formData.driverName}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-bold outline-none transition-all block"
                  onChange={e => setFormData({...formData, driverName: e.target.value})}
                />
              </div>
            </div>
            
            <div className="flex gap-4 mt-10">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors font-bold"
              >
                取消
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 py-3.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all font-bold active:scale-95"
              >
                {editingVehicleId ? '提交修改' : '确认录入'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 - 极高 z-index */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center">
            <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-trash-can text-3xl"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">确认删除这辆车？</h3>
            <p className="text-slate-500 mb-8 text-sm">
              此操作将从系统中永久移除车牌为 <strong>{vehicles.find(v => v.id === isDeleteConfirmOpen)?.plateNumber}</strong> 的车辆档案。相关账目记录将保留，但不再关联此车辆信息。
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setIsDeleteConfirmOpen(null)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
              >
                确定删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleList;
