import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton, IonButton, IonIcon, IonSpinner, IonModal, AlertController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { ShoppingService } from '../../../shopping/services/shopping.service';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline } from 'ionicons/icons';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { ListProductsComponent } from '../../components/list-products/list-products.component';
import { FormProductsComponent } from '../../components/form-products/form-products.component';
import { ProductInterface } from '../../interfaces/product.interface';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { MarketService } from '../../../markets/services/market.service';

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonBackButton, IonButton, IonIcon, ThemeToggleComponent, IonSpinner, ListProductsComponent, IonModal, FormProductsComponent, ConfirmModalComponent],
})
export default class ProductPage implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private shoppingService = inject(ShoppingService);
  private marketService = inject(MarketService);

  // Datos de la lista
  listId = signal<string>('');
  nombreTienda = signal<string>('');

  // Signals del servicio
  productos = this.productService.productos;
  isLoading = this.productService.isLoading;
  totalProductos = this.productService.totalProductos;
  productosComprados = this.productService.productosComprados;

  isModalOpen = signal<boolean>(false);
  productoSeleccionado = signal<ProductInterface | null>(null);

    // Signals para el modal de confirmación
  isConfirmModalOpen = signal<boolean>(false);
  mensajeConfirmacion = signal<string>('');

    // Signals para el modal de eliminación
  isDeleteModalOpen = signal<boolean>(false);
  productoAEliminar = signal<ProductInterface | null>(null);

    // Signals para el modal de traslado (NUEVO)
  isTrasladoModalOpen = signal<boolean>(false);
  productoATrasladar = signal<ProductInterface | null>(null);
  tiendaDestinoSeleccionada = signal<string>('');
  tiendas = this.marketService.tiendas;

  constructor() {
    addIcons({ addOutline, arrowBackOutline });
  }

  ngOnInit() {
    // Obtenemos el ID de la lista desde la URL
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.listId.set(id);
      this.productService.cargarProductos(id);
      this.marketService.cargarTiendas();

      // Buscamos el nombre de la tienda en las listas cargadas
      this.shoppingService.cargarListas().then(() => {
        const lista = this.shoppingService.listas().find(l => l.id === id);
        if (lista?.markets?.store_name) {
          this.nombreTienda.set(lista.markets.store_name);
        }
      });
    }
  }

  abrirModalAgregar() {
    this.productoSeleccionado.set(null);
    this.isModalOpen.set(true);
  }

  abrirModalEditar(producto: ProductInterface) {
    this.productoSeleccionado.set(producto);
    this.isModalOpen.set(true);
  }

  cerrarModalAgregar() {
    this.isModalOpen.set(false);
    this.productoSeleccionado.set(null);
  }

  async onGuardarProducto(data: { name: string; quantity: string }) {
    const productoEditando = this.productoSeleccionado();
    let exito = false;

    if (productoEditando) {
      exito = await this.productService.editarProducto(productoEditando.id, data.name, data.quantity, this.listId());
    } else {
      exito = await this.productService.agregarProducto(this.listId(), data.name, data.quantity);
    }

    if (exito) {
      this.cerrarModalAgregar();
    }
  }

  async onCambiarEstado(event: { id: string; status: 'pending' | 'purchased' }) {
    await this.productService.cambiarEstado(event.id, event.status, this.listId());
  }

  volver() {
    this.router.navigate(['/app/shopping-list']);
  }

  async onFinalizarCompra() {
    const pendientes = this.totalProductos() - this.productosComprados();
    if (pendientes > 0) {
        this.mensajeConfirmacion.set(`Te quedan ${pendientes} producto(s) sin comprar. ¿Estás seguro de que deseas finalizar la compra?`);
      } else {
        this.mensajeConfirmacion.set('¿Estás seguro de que deseas finalizar esta compra? Se borrará la lista.');
      }

      this.isConfirmModalOpen.set(true);

  }

  async ejecutarFinalizacion() {
    const exito = await this.shoppingService.finalizarLista(this.listId());
    if (exito) {
      this.router.navigate(['/app/shopping-list']);
    }
  }

  onSolicitarEliminarProducto(producto: ProductInterface) {
    this.productoAEliminar.set(producto);
    this.isDeleteModalOpen.set(true);
  }

  async ejecutarEliminacion() {
    const producto = this.productoAEliminar();
    if (producto) {
      await this.productService.eliminarProducto(producto.id, this.listId());
      this.isDeleteModalOpen.set(false);
      this.productoAEliminar.set(null);
    }
  }

    // --- NUEVA LÓGICA DE TRASLADO (PASO 7 y 8) ---
  onSolicitarTraslado(producto: ProductInterface) {
    this.productoATrasladar.set(producto);
    this.tiendaDestinoSeleccionada.set(''); // Limpiamos la selección
    this.isTrasladoModalOpen.set(true);
  }

  async ejecutarTraslado() {
    const producto = this.productoATrasladar();
    const tiendaId = this.tiendaDestinoSeleccionada();

    if (!producto || !tiendaId) return;

    const exito = await this.productService.trasladarProducto(producto.id, tiendaId, this.listId());

    if (exito) {
      // RECARGAMOS LAS LISTAS DE COMPRAS AQUÍ
      await this.shoppingService.cargarListas();

      this.isTrasladoModalOpen.set(false);
      this.productoATrasladar.set(null);
      this.tiendaDestinoSeleccionada.set('');
    }
  }



}
