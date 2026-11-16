import { Component, effect, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonItem, IonInput, IonButton, IonSpinner } from '@ionic/angular';
import { MarketInterface } from '../../interfaces/market.interface';

@Component({
  selector: 'app-add-market',
  templateUrl: './add-market.component.html',
  styleUrls: ['./add-market.component.scss'],
  imports: [ReactiveFormsModule, IonItem, IonInput, IonButton, IonSpinner],
})
export class AddMarketComponent {

private fb = inject(FormBuilder);

  // Si recibimos una tienda, estamos en modo edición
  tiendaAEditar = input<MarketInterface | null>(null);

  guardar = output<string>();
  cancelar = output<void>();

  isLoading = false;

  form = this.fb.group({
    storeName: ['', [Validators.required, Validators.minLength(2)]]
  });

  constructor() {
    // Efecto que se ejecuta cuando cambia la tienda a editar
    effect(() => {
      const tienda = this.tiendaAEditar();
      if (tienda) {
        // Si hay tienda, precargamos el nombre en el formulario
        this.form.patchValue({ storeName: tienda.store_name });
      } else {
        // Si no, limpiamos el formulario
        this.form.reset();
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardar.emit(this.form.value.storeName!);
  }

  onCancelar() {
    this.cancelar.emit();
  }

}
