import { Component, input, OnInit, output } from '@angular/core';
import { addIcons } from 'ionicons';
import { alertCircleOutline, checkmarkCircleOutline, closeOutline } from 'ionicons/icons';
import { IonIcon, IonButton } from '@ionic/angular';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.scss'],
  imports: [IonIcon, IonButton],
})
export class ConfirmModalComponent {

// Propiedades configurables desde el padre
  titulo = input<string>('¿Estás seguro?');
  mensaje = input<string>('');
  textoConfirmar = input<string>('Sí, continuar');
  textoCancelar = input<string>('Cancelar');

  // Tipo de alerta: 'danger' (rojo), 'warning' (amarillo), 'success' (verde)
  tipo = input<'danger' | 'warning' | 'success'>('danger');

  // Eventos
  confirmar = output<void>();
  cancelar = output<void>();

  constructor() {
    addIcons({ alertCircleOutline, checkmarkCircleOutline, closeOutline });
  }

  onConfirmar() {
    this.confirmar.emit();
  }

  onCancelar() {
    this.cancelar.emit();
  }

}
