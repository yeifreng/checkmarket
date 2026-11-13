import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthFormComponent } from '../../components/auth-form/auth-form.component';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [CommonModule, FormsModule, AuthFormComponent, ThemeToggleComponent],
})
export default class LoginPage {

  private router = inject(Router);
  private authService = inject(AuthService);

  isLoading = this.authService.isLoading;

  async onFormSubmit(email: string) {
    // Llamamos al servicio que se conecta con Supabase
    const exito = await this.authService.solicitarCodigo(email);

    if (exito) {
      // Si el correo se envió con éxito, navegamos a la pantalla del OTP
      this.router.navigate(['/verify-otp']);
    }
  }

}
