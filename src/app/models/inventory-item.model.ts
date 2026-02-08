export interface InventoryItem {
  id?: string;
  name: string;
  description: string;
  category: string;
  quantity: number;
  minimumStock: number;
  unitPrice: number;
  supplier: string;
  location: string;
  lastUpdated?: Date;
  createdAt?: Date;
}

export interface StockMovement {
  id?: string;
  itemId: string;
  itemName?: string;
  movementType: 'IN' | 'OUT';
  quantity: number;
  reason: string;
  performedBy: string;
  timestamp: Date;
}

export interface DashboardStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  recentMovements: StockMovement[];
}
