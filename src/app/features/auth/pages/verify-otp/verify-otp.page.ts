import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';
import { AuthFormComponent } from '../../components/auth-form/auth-form.component';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-otp',
  templateUrl: './verify-otp.page.html',
  styleUrls: ['./verify-otp.page.scss'],
  imports: [RouterLink, CommonModule, FormsModule, AuthFormComponent, ThemeToggleComponent],
})
export default class VerifyOtpPage {

  private router = inject(Router);
  private authService = inject(AuthService);

  isLoading = this.authService.isLoading;

  async onFormSubmit(codigo: string) {
     // Llamamos al servicio para verificar el código con Supabase
    const exito = await this.authService.verificarCodigo(codigo);

    if (exito) {
      // Si el código es correcto, navegamos a la pantalla principal
      this.router.navigate(['/markets']);
    }
  }

}
