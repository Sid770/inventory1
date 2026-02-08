import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InventoryService } from '../../services/inventory.service';
import { InventoryItem } from '../../models/inventory-item.model';

@Component({
  selector: 'app-stock-movement',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './stock-movement.component.html',
  styleUrl: './stock-movement.component.css'
})
export class StockMovementComponent implements OnInit {
  movementForm: FormGroup;
  item = signal<InventoryItem | null>(null);
  movementType = signal<'IN' | 'OUT'>('IN');
  loading = signal(false);
  submitError = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.movementForm = this.fb.group({
      quantity: [0, [Validators.required, Validators.min(1)]],
      reason: ['', [Validators.required, Validators.minLength(5)]],
      performedBy: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const itemId = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.url[this.route.snapshot.url.length - 1].path;
    
    if (type === 'stock-in') {
      this.movementType.set('IN');
    } else if (type === 'stock-out') {
      this.movementType.set('OUT');
    }

    if (itemId) {
      this.loadItem(itemId);
    }
  }

  loadItem(id: string): void {
    this.loading.set(true);
    this.inventoryService.getItemById(id).subscribe({
      next: (item) => {
        this.item.set(item);
        this.loading.set(false);
        
        // Add validator for stock out
        if (this.movementType() === 'OUT') {
          this.movementForm.get('quantity')?.addValidators(
            Validators.max(item.quantity)
          );
        }
      },
      error: (err) => {
        console.error('Error loading item:', err);
        this.submitError.set('Failed to load item');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.movementForm.valid && this.item()) {
      this.loading.set(true);
      this.submitError.set(null);

      const { quantity, reason, performedBy } = this.movementForm.value;
      const itemId = this.item()!.id!;

      const operation = this.movementType() === 'IN'
        ? this.inventoryService.stockIn(itemId, quantity, reason, performedBy)
        : this.inventoryService.stockOut(itemId, quantity, reason, performedBy);

      operation.subscribe({
        next: () => {
          this.router.navigate(['/inventory']);
        },
        error: (err) => {
          console.error('Error recording movement:', err);
          this.submitError.set('Failed to record stock movement. Please try again.');
          this.loading.set(false);
        }
      });
    } else {
      this.markFormGroupTouched(this.movementForm);
    }
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.movementForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.movementForm.get(fieldName);
    if (field?.hasError('required')) return 'This field is required';
    if (field?.hasError('min')) return `Minimum value is ${field.errors?.['min'].min}`;
    if (field?.hasError('max')) return `Maximum available is ${field.errors?.['max'].max}`;
    if (field?.hasError('minlength')) return `Minimum length is ${field.errors?.['minlength'].requiredLength}`;
    return '';
  }

  getNewQuantity(): number {
    if (!this.item()) return 0;
    const currentQty = this.item()!.quantity;
    const movementQty = this.movementForm.get('quantity')?.value || 0;
    return this.movementType() === 'IN' ? currentQty + movementQty : currentQty - movementQty;
  }
}
