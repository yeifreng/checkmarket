import { Component, input, output } from '@angular/core';
import { MarketInterface } from '../../interfaces/market.interface';
import { addIcons } from 'ionicons';
import { cartOutline, checkmarkCircleOutline, timeOutline } from 'ionicons/icons';
import { IonIcon, IonButton } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-list-market',
  templateUrl: './list-market.component.html',
  styleUrls: ['./list-market.component.scss'],
  imports: [IonIcon, IonButton, CommonModule],
})
export class ListMarketComponent {

 // Recibimos la lista de mercados
  mercados = input<MarketInterface[]>([]);

  // Emitimos eventos al padre
  finalizar = output<string>();
  verProductos = output<string>();

  constructor() {
    addIcons({ checkmarkCircleOutline, timeOutline, cartOutline });
  }

  onFinalizar(id: string) {
    this.finalizar.emit(id);
  }

  onVerProductos(id: string) {
    this.verProductos.emit(id);
  }

}
