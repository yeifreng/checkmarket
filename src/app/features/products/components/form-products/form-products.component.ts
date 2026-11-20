import { Component, effect, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonItem, IonInput, IonButton, IonSpinner } from '@ionic/angular';
import { ProductInterface } from '../../interfaces/product.interface';

@Component({
  selector: 'app-form-products',
  templateUrl: './form-products.component.html',
  styleUrls: ['./form-products.component.scss'],
  imports: [ReactiveFormsModule, IonItem, IonInput, IonButton, IonSpinner],
})
export class FormProductsComponent {

 private fb = inject(FormBuilder);

  // Si recibimos un producto, estamos en modo edición
  productoAEditar = input<ProductInterface | null>(null);

  // Emitimos los datos al padre
  guardar = output<{ name: string; quantity: string }>();
  cancelar = output<void>();

  isLoading = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    quantity: ['', [Validators.required]]
  });

  constructor() {
    effect(() => {
      const producto = this.productoAEditar();
      if (producto) {
        this.form.patchValue({ name: producto.name, quantity: producto.quantity });
      } else {
        this.form.reset();
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardar.emit({
      name: this.form.value.name!,
      quantity: this.form.value.quantity!
    });
  }

  onCancelar() {
    this.cancelar.emit();
  }

}
