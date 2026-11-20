import { Component, input, OnInit, output } from '@angular/core';
import { ProductInterface } from '../../interfaces/product.interface';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline, swapHorizontalOutline } from 'ionicons/icons';
import { IonCheckbox, IonButton, IonIcon } from '@ionic/angular';

@Component({
  selector: 'app-list-products',
  templateUrl: './list-products.component.html',
  styleUrls: ['./list-products.component.scss'],
  imports: [IonCheckbox, IonButton, IonIcon],
})
export class ListProductsComponent {

// Datos que vienen del padre
  productos = input<ProductInterface[]>([]);
  total = input<number>(0);
  comprados = input<number>(0);

  // Eventos que van hacia el padre
  cambiarEstado = output<{ id: string; status: 'pending' | 'purchased' }>();
  solicitarEliminar = output<ProductInterface>();
  editar = output<ProductInterface>();
  solicitarTraslado = output<ProductInterface>();

  constructor() {
    addIcons({ trashOutline, createOutline, swapHorizontalOutline });
  }

  onCheckChange(producto: ProductInterface, event: any) {
    const nuevoEstado = event.detail.checked ? 'purchased' : 'pending';
    this.cambiarEstado.emit({ id: producto.id, status: nuevoEstado });
  }

  onSolicitarEliminar(producto: ProductInterface) {
    this.solicitarEliminar.emit(producto);
  }

  onEditar(producto: ProductInterface) {
    this.editar.emit(producto);
  }

  onSolicitarTraslado(producto: ProductInterface) {
    this.solicitarTraslado.emit(producto);
  }

}
