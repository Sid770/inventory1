import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../services/inventory.service';
import { InventoryItem } from '../../models/inventory-item.model';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './inventory-list.component.html',
  styleUrl: './inventory-list.component.css'
})
export class InventoryListComponent implements OnInit {
  items = signal<InventoryItem[]>([]);
  filteredItems = signal<InventoryItem[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('all');
  loading = signal(true);

  categories = signal<string[]>(['all']);

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadItems();
  }

  getTotalQuantity(): number {
    return this.filteredItems().reduce((sum, item) => sum + item.quantity, 0);
  }

  getTotalValue(): number {
    return this.filteredItems().reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  }

  loadItems(): void {
    this.loading.set(true);
    this.inventoryService.getItems().subscribe({
      next: (items) => {
        this.items.set(items);
        this.filteredItems.set(items);
        this.extractCategories(items);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading items:', err);
        this.loading.set(false);
      }
    });
  }

  extractCategories(items: InventoryItem[]): void {
    const cats = new Set(items.map(item => item.category));
    this.categories.set(['all', ...Array.from(cats)]);
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.filterItems();
  }

  onCategoryChange(category: string): void {
    this.selectedCategory.set(category);
    this.filterItems();
  }

  filterItems(): void {
    let filtered = this.items();
    
    // Filter by category
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(item => item.category === this.selectedCategory());
    }
    
    // Filter by search term
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.supplier.toLowerCase().includes(term)
      );
    }
    
    this.filteredItems.set(filtered);
  }

  deleteItem(item: InventoryItem): void {
    if (confirm(`Are you sure you want to delete "${item.name}"?`)) {
      this.inventoryService.deleteItem(item.id!).subscribe({
        next: () => {
          this.loadItems();
        },
        error: (err) => console.error('Error deleting item:', err)
      });
    }
  }

  getStockStatus(item: InventoryItem): string {
    if (item.quantity === 0) return 'out-of-stock';
    if (item.quantity <= item.minimumStock) return 'low-stock';
    return 'in-stock';
  }

  getStockLabel(item: InventoryItem): string {
    if (item.quantity === 0) return 'Out of Stock';
    if (item.quantity <= item.minimumStock) return 'Low Stock';
    return 'In Stock';
  }
}
