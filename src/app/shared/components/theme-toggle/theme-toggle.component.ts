import { Component, inject, OnInit } from '@angular/core';
import { Theme } from '../../../core/services/theme';
import { IonIcon, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { moonOutline, sunnyOutline } from 'ionicons/icons'; // Importamos los íconos

@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.component.html',
  styleUrls: ['./theme-toggle.component.scss'],
  imports: [IonIcon, IonButton],
})
export class ThemeToggleComponent {

  public themeService = inject(Theme);

  constructor() {
    // Registramos los íconos para que Ionic los reconozca
    addIcons({ moonOutline, sunnyOutline });
  }

  toggle() {
    this.themeService.toggleTheme();
  }

}
