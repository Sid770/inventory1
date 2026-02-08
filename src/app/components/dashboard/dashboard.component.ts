import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InventoryService } from '../../services/inventory.service';
import { DashboardStats, InventoryItem } from '../../models/inventory-item.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  stats = signal<DashboardStats>({
    totalItems: 0,
    totalValue: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    recentMovements: []
  });

  lowStockItems = signal<InventoryItem[]>([]);
  loading = signal(true);

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading.set(true);
    
    this.inventoryService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading dashboard:', err);
        this.loading.set(false);
      }
    });

    this.inventoryService.getLowStockItems().subscribe({
      next: (items) => this.lowStockItems.set(items),
      error: (err) => console.error('Error loading low stock items:', err)
    });
  }

  getAlertClass(item: InventoryItem): string {
    if (item.quantity === 0) return 'alert-danger';
    if (item.quantity <= item.minimumStock) return 'alert-warning';
    return 'alert-info';
  }

  getStockPercentage(item: InventoryItem): number {
    const safeStock = item.minimumStock * 2;
    return Math.min((item.quantity / safeStock) * 100, 100);
  }
}
