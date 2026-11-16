import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonIcon, IonSpinner, IonModal, AlertController } from '@ionic/angular';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { MarketService } from '../../services/market.service';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, storefrontOutline, trashOutline } from 'ionicons/icons';
import { ListMarketComponent } from '../../components/list-market/list-market.component';
import { AddMarketComponent } from '../../components/add-market/add-market.component';
import { MarketInterface } from '../../interfaces/market.interface';

@Component({
  selector: 'app-market',
  templateUrl: './market.page.html',
  styleUrls: ['./market.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, ThemeToggleComponent, IonButton, IonIcon, IonSpinner, IonModal, AddMarketComponent],
})
export default class MarketPage implements OnInit{

  private marketService = inject(MarketService);
  private alertController = inject(AlertController);

  tiendas = this.marketService.tiendas;
  isLoading = this.marketService.isLoading;

  isModalOpen = signal<boolean>(false);
  tiendaSeleccionada = signal<MarketInterface | null>(null);

  constructor() {
    addIcons({ addOutline, storefrontOutline, createOutline, trashOutline });
  }

  ngOnInit() {
    this.marketService.cargarTiendas();
  }

  abrirModalCrear() {
    this.tiendaSeleccionada.set(null);
    this.isModalOpen.set(true);
  }

  abrirModalEditar(tienda: MarketInterface) {
    this.tiendaSeleccionada.set(tienda);
    this.isModalOpen.set(true);
  }

  cerrarModalCrear() {
    this.isModalOpen.set(false);
    this.tiendaSeleccionada.set(null);
  }

  async onGuardarTienda(storeName: string) {
    const tiendaEditando = this.tiendaSeleccionada();
    let exito = false;

    if (tiendaEditando) {
      exito = await this.marketService.editarTienda(tiendaEditando.id, storeName);
    } else {
      exito = await this.marketService.crearTienda(storeName);
    }

    if (exito) this.cerrarModalCrear();
  }

  async confirmarEliminar(tienda: MarketInterface) {
    const alert = await this.alertController.create({
      header: 'Eliminar Tienda',
      message: `¿Estás seguro de que quieres eliminar "${tienda.store_name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.marketService.eliminarTienda(tienda.id);
          }
        }
      ]
    });
    await alert.present();
  }

}
