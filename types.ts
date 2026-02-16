
export enum ExpenseCategory {
  FUEL = '油费',
  ETC = 'ETC费用',
  MAINTENANCE = '维修费用',
  INSPECTION = '车检费用',
  OTHER = '其他'
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  etcNumber: string;
  driverName?: string;
}

export interface ExpenseRecord {
  id: string;
  vehicleId: string;
  date: string;
  amount: number;
  category: ExpenseCategory;
  note?: string;
}

export interface RevenueRecord {
  id: string;
  vehicleId: string;
  date: string;
  amount: number;
  note?: string;
}

export interface MonthlyStats {
  month: string;
  revenue: number;
  expense: number;
  profit: number;
}
