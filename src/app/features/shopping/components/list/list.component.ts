import { Component, inject, input, OnInit, output } from '@angular/core';
import { ShoppingInterface } from '../../interfaces/shopping.interface';
import { addIcons } from 'ionicons';
import { cartOutline, arrowForwardOutline, trashOutline, swapHorizontalOutline  } from 'ionicons/icons';
import { IonIcon, IonButton } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
  imports: [CommonModule, IonIcon, IonButton, ],
})
export class ListComponent {

 // Recibimos las listas desde la página padre
  listas = input<ShoppingInterface[]>([]);

  // Emitimos eventos hacia la página padre
  verDetalle = output<string>();
  finalizarLista = output<string>();
  cambiarTienda = output<string>();

  constructor() {
    addIcons({ cartOutline, arrowForwardOutline, trashOutline, swapHorizontalOutline  });
  }

  onVerDetalle(id: string) {
    this.verDetalle.emit(id);
  }

  onFinalizar(id: string) {
    this.finalizarLista.emit(id);
  }

  onCambiarTienda(id: string) {
    this.cambiarTienda.emit(id);
  }

}
