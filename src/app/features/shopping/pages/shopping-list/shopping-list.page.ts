import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonButton, IonIcon, IonSpinner, IonModal, IonSelect, IonSelectOption } from '@ionic/angular';
import { ShoppingService } from '../../services/shopping.service';
import { MarketService } from '../../../markets/services/market.service';
import { addIcons } from 'ionicons';
import { addOutline } from 'ionicons/icons';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { ListComponent } from '../../components/list/list.component';
import { ProductService } from '../../../products/services/product.service';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-shopping-list',
  templateUrl: './shopping-list.page.html',
  styleUrls: ['./shopping-list.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonButton, IonIcon, ThemeToggleComponent, IonSpinner, ListComponent, IonModal, ConfirmModalComponent],
})
export default class ShoppingListPage {

  private shoppingService = inject(ShoppingService);
  public marketService = inject(MarketService);
  private productService = inject(ProductService);
  private router = inject(Router);

  listas = this.shoppingService.listas;
  tiendas = this.marketService.tiendas; // Para el select del modal
  isLoading = this.shoppingService.isLoading;

  isModalOpen = signal<boolean>(false);
  tiendaSeleccionada = signal<string>('');
  tiendaActualDeLista = signal<string>('');

    // Signals para el modal de eliminación de lista
  isDeleteModalOpen = signal<boolean>(false);
  listaAEliminar = signal<string>('');
  mensajeEliminacion = signal<string>('');

    // Signals para el modal de cambio de tienda
  isCambiarTiendaModalOpen = signal<boolean>(false);
  listaACambiarTienda = signal<string>('');
  nuevaTiendaSeleccionada = signal<string>('');

  constructor() {
    addIcons({ addOutline });
  }

  ngOnInit() {
    this.shoppingService.cargarListas();
    this.marketService.cargarTiendas();
  }

  abrirModalCrear() {
    this.tiendaSeleccionada.set('');
    this.isModalOpen.set(true);
  }

  cerrarModalCrear() {
    this.isModalOpen.set(false);
  }

  async onCrearLista() {
    const marketId = this.tiendaSeleccionada();
    if (!marketId) return;

    const exito = await this.shoppingService.crearLista(marketId);
    if (exito) {
      this.cerrarModalCrear();
    }
  }

  onVerDetalle(listId: string) {
    this.router.navigate(['/products', listId]);
  }


  // --- NUEVA LÓGICA DE ELIMINACIÓN CON ADVERTENCIA ---
  async onSolicitarEliminarLista(listId: string) {
    this.listaAEliminar.set(listId);

    // Cargamos los productos de esta lista para saber si hay pendientes
    await this.productService.cargarProductos(listId);
    const pendientes = this.productService.totalProductos() - this.productService.productosComprados();

    if (pendientes > 0) {
      this.mensajeEliminacion.set(`Esta lista tiene ${pendientes} producto(s) sin comprar. ¿Estás seguro de que deseas eliminarla?`);
    } else {
      this.mensajeEliminacion.set('¿Estás seguro de que deseas eliminar esta lista?');
    }

    this.isDeleteModalOpen.set(true);
  }

  async ejecutarEliminacionLista() {
    const listId = this.listaAEliminar();
    if (listId) {
      await this.shoppingService.finalizarLista(listId);
      this.isDeleteModalOpen.set(false);
      this.listaAEliminar.set('');
    }
  }

  async onFinalizarLista(listId: string) {
    // Por ahora, simplemente finalizamos (Sprint 8 lo mejorará con la alerta)
    await this.shoppingService.finalizarLista(listId);
  }




  // --- LÓGICA PARA CAMBIAR TIENDA ---
  onSolicitarCambiarTienda(listId: string) {
    this.listaACambiarTienda.set(listId);
    const lista = this.listas().find(l => l.id === listId);
    if (lista) {
      this.tiendaActualDeLista.set(lista.market_id);
    }
    this.nuevaTiendaSeleccionada.set(''); // Limpiamos la selección
    this.isCambiarTiendaModalOpen.set(true);
  }

  async ejecutarCambioTienda() {
    const listId = this.listaACambiarTienda();
    const marketId = this.nuevaTiendaSeleccionada();

    if (!listId || !marketId) return;

    const exito = await this.shoppingService.cambiarTiendaDeLista(listId, marketId);

    if (exito) {
      this.isCambiarTiendaModalOpen.set(false);
      this.listaACambiarTienda.set('');
      this.nuevaTiendaSeleccionada.set('');
    }
  }

}
