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
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { ShoppingService } from '../../../shopping/services/shopping.service';


@Component({
  selector: 'app-market',
  templateUrl: './market.page.html',
  styleUrls: ['./market.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, ThemeToggleComponent, IonButton, IonIcon, IonSpinner, IonModal, AddMarketComponent, ConfirmModalComponent, ListMarketComponent],
})
export default class MarketPage implements OnInit{

  private marketService = inject(MarketService);
  private shoppingService = inject(ShoppingService);

  tiendas = this.marketService.tiendas;
  isLoading = this.marketService.isLoading;

  isModalOpen = signal<boolean>(false);
  tiendaSeleccionada = signal<MarketInterface | null>(null);

    // Signals para el modal de eliminación
  isDeleteModalOpen = signal<boolean>(false);
  tiendaAEliminar = signal<MarketInterface | null>(null);
  tituloModalEliminar = signal<string>('Eliminar Tienda');
  mensajeEliminacion = signal<string>('');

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

// --- NUEVA LÓGICA DE ELIMINACIÓN CON VERIFICACIÓN ---
  async onSolicitarEliminar(tienda: MarketInterface) {
    // Verificamos si la tienda tiene una lista activa
    const tieneListaActiva = await this.marketService.verificarListaActiva(tienda.id);

    this.tiendaAEliminar.set(tienda);

    if (tieneListaActiva) {
      // Mensaje especial si tiene lista activa
      this.isDeleteModalOpen.set(true);
      this.tituloModalEliminar.set('¡Atención!');
      this.mensajeEliminacion.set(`La tienda "${tienda.store_name}" tiene una lista de compras activa. Si la eliminas, perderás todos los productos de esa lista. ¿Estás seguro de que deseas continuar?`);
    } else {
      this.isDeleteModalOpen.set(true);
      this.tituloModalEliminar.set('Eliminar Tienda');
      this.mensajeEliminacion.set(`¿Estás seguro de que quieres eliminar "${tienda.store_name}"?`);
    }
  }

  async ejecutarEliminacion() {
    const tienda = this.tiendaAEliminar();
    if (tienda) {
      await this.marketService.eliminarTienda(tienda.id);
      await this.shoppingService.cargarListas();
      this.isDeleteModalOpen.set(false);
      this.tiendaAEliminar.set(null);
    }
  }

}
