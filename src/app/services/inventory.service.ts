import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { InventoryItem, StockMovement, DashboardStats } from '../models/inventory-item.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private apiUrl = 'http://localhost:5000/api'; // Local API URL
  private itemsSubject = new BehaviorSubject<InventoryItem[]>([]);
  items$ = this.itemsSubject.asObservable();
  
  private movementsSubject = new BehaviorSubject<StockMovement[]>([]);
  movements$ = this.movementsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadItems();
    this.loadMovements();
  }

  // Items CRUD
  loadItems(): void {
    this.http.get<InventoryItem[]>(`${this.apiUrl}/inventory`).subscribe({
      next: (items) => this.itemsSubject.next(items),
      error: (err) => console.error('Error loading items:', err)
    });
  }

  getItems(): Observable<InventoryItem[]> {
    return this.items$;
  }

  getItemById(id: string): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.apiUrl}/inventory/${id}`);
  }

  addItem(item: InventoryItem): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(`${this.apiUrl}/inventory`, item).pipe(
      tap(() => this.loadItems())
    );
  }

  updateItem(id: string, item: InventoryItem): Observable<InventoryItem> {
    return this.http.put<InventoryItem>(`${this.apiUrl}/inventory/${id}`, item).pipe(
      tap(() => this.loadItems())
    );
  }

  deleteItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/inventory/${id}`).pipe(
      tap(() => this.loadItems())
    );
  }

  // Stock Movements
  loadMovements(): void {
    this.http.get<StockMovement[]>(`${this.apiUrl}/movements`).subscribe({
      next: (movements) => this.movementsSubject.next(movements),
      error: (err) => console.error('Error loading movements:', err)
    });
  }

  stockIn(itemId: string, quantity: number, reason: string, performedBy: string): Observable<StockMovement> {
    const movement: StockMovement = {
      itemId,
      movementType: 'IN',
      quantity,
      reason,
      performedBy,
      timestamp: new Date()
    };
    return this.http.post<StockMovement>(`${this.apiUrl}/movements`, movement).pipe(
      tap(() => {
        this.loadItems();
        this.loadMovements();
      })
    );
  }

  stockOut(itemId: string, quantity: number, reason: string, performedBy: string): Observable<StockMovement> {
    const movement: StockMovement = {
      itemId,
      movementType: 'OUT',
      quantity,
      reason,
      performedBy,
      timestamp: new Date()
    };
    return this.http.post<StockMovement>(`${this.apiUrl}/movements`, movement).pipe(
      tap(() => {
        this.loadItems();
        this.loadMovements();
      })
    );
  }

  getMovements(): Observable<StockMovement[]> {
    return this.movements$;
  }

  getLowStockItems(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`${this.apiUrl}/inventory/low-stock`);
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/inventory/dashboard`);
  }

  // Alert check
  checkLowStockAlerts(items: InventoryItem[]): InventoryItem[] {
    return items.filter(item => item.quantity <= item.minimumStock);
  }
}
