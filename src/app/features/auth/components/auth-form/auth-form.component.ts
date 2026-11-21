import { Component, effect, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonItem, IonInput, IonButton, IonSpinner, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bagHandleOutline, mailOutline, arrowForwardOutline, shieldCheckmarkOutline } from 'ionicons/icons';

@Component({
  selector: 'app-auth-form',
  templateUrl: './auth-form.component.html',
  styleUrls: ['./auth-form.component.scss'],
  imports: [ReactiveFormsModule, IonItem, IonInput, IonButton, IonSpinner, IonContent, IonIcon],
})
export class AuthFormComponent {

  private fb = inject(FormBuilder);

  // Propiedades modernas con Signals
  titulo = input<string>('');
  subtitulo = input<string>('');
  textoBoton = input<string>('Continuar');
  tipoInput = input<'email' | 'text'>('text');
  maxLength = input<number | null>(null);
  isLoading = input<boolean>(false);
  placeholder = input<string>('');
  textCenter = input<boolean>(false);

  // Evento moderno
  formSubmit = output<string>();

  // Formulario interno
  form = this.fb.group({
    valor: ['', [Validators.required]]
  });

  constructor() {

    addIcons({ bagHandleOutline, mailOutline, arrowForwardOutline, shieldCheckmarkOutline });

    // Efecto que escucha si cambia el tipoInput o maxLength
    effect(() => {
      const control = this.form.get('valor');
      const esEmail = this.tipoInput() === 'email';
      const longitud = this.maxLength();

      if (esEmail) {
        // Si es email, exigimos que sea un correo válido
        control?.setValidators([Validators.required, Validators.email]);
      } else if (longitud) {
        // Si tiene una longitud definida (ej. OTP de 6), exigimos exactamente esa longitud
        control?.setValidators([Validators.required, Validators.minLength(longitud), Validators.maxLength(longitud)]);
      } else {
        // Si es texto normal sin longitud específica, solo que no esté vacío
        control?.setValidators([Validators.required]);
      }

      control?.updateValueAndValidity(); // Refrescamos la validación
    });
  }


  enviar() {
    if (this.form.invalid) {
    this.form.markAllAsTouched();
      return;
    }
    this.formSubmit.emit(this.form.value.valor!);
  }

}
