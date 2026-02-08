import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InventoryService } from '../../services/inventory.service';
import { InventoryItem } from '../../models/inventory-item.model';

@Component({
  selector: 'app-inventory-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './inventory-form.component.html',
  styleUrl: './inventory-form.component.css'
})
export class InventoryFormComponent implements OnInit {
  inventoryForm: FormGroup;
  isEditMode = signal(false);
  itemId = signal<string | null>(null);
  loading = signal(false);
  submitError = signal<string | null>(null);

  categories = [
    'Electronics',
    'Furniture',
    'Office Supplies',
    'Hardware',
    'Software',
    'Raw Materials',
    'Finished Goods',
    'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private inventoryService: InventoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.inventoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(0)]],
      minimumStock: [0, [Validators.required, Validators.min(0)]],
      unitPrice: [0, [Validators.required, Validators.min(0.01)]],
      supplier: ['', Validators.required],
      location: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode.set(true);
      this.itemId.set(id);
      this.loadItem(id);
    }
  }

  loadItem(id: string): void {
    this.loading.set(true);
    this.inventoryService.getItemById(id).subscribe({
      next: (item) => {
        this.inventoryForm.patchValue(item);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading item:', err);
        this.submitError.set('Failed to load item');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.inventoryForm.valid) {
      this.loading.set(true);
      this.submitError.set(null);

      const item: InventoryItem = this.inventoryForm.value;

      const operation = this.isEditMode()
        ? this.inventoryService.updateItem(this.itemId()!, item)
        : this.inventoryService.addItem(item);

      operation.subscribe({
        next: () => {
          this.router.navigate(['/inventory']);
        },
        error: (err) => {
          console.error('Error saving item:', err);
          this.submitError.set('Failed to save item. Please try again.');
          this.loading.set(false);
        }
      });
    } else {
      this.markFormGroupTouched(this.inventoryForm);
    }
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.inventoryForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.inventoryForm.get(fieldName);
    if (field?.hasError('required')) return 'This field is required';
    if (field?.hasError('minlength')) return `Minimum length is ${field.errors?.['minlength'].requiredLength}`;
    if (field?.hasError('min')) return `Minimum value is ${field.errors?.['min'].min}`;
    return '';
  }
}
