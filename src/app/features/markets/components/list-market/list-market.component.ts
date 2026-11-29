import { Component, input, output } from '@angular/core';
import { MarketInterface } from '../../interfaces/market.interface';
import { addIcons } from 'ionicons';
import { cartOutline, checkmarkCircleOutline, createOutline, timeOutline, trashOutline } from 'ionicons/icons';
import { IonIcon, IonButton } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-list-market',
  templateUrl: './list-market.component.html',
  styleUrls: ['./list-market.component.scss'],
  imports: [IonIcon, IonButton, CommonModule],
})
export class ListMarketComponent {

 // Recibimos las tiendas desde el padre
  tiendas = input<MarketInterface[]>([]);

  // Emitimos eventos hacia el padre
  editar = output<MarketInterface>();
  eliminar = output<MarketInterface>();

  constructor() {
    addIcons({ createOutline, trashOutline });
  }

  onEditar(tienda: MarketInterface) {
    this.editar.emit(tienda);
  }

  onEliminar(tienda: MarketInterface) {
    this.eliminar.emit(tienda);
  }

}
