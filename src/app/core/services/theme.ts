import { effect, Service, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Service()
export class Theme {

// Signal que guarda si el modo oscuro está activo o no
  public isDarkMode = signal<boolean>(false);

  constructor() {
    this.cargarTemaGuardado();

    // Este efecto se ejecuta automáticamente cada vez que isDarkMode cambie
    effect(() => {
      this.aplicarTemaEnHTML(this.isDarkMode());
    });
  }

  /**
   * Alterna entre modo claro y oscuro
   */
  async toggleTheme() {
    const nuevoEstado = !this.isDarkMode();
    this.isDarkMode.set(nuevoEstado);

    // Guardamos la preferencia en el almacenamiento del dispositivo
    await Preferences.set({
      key: 'darkMode',
      value: nuevoEstado ? 'true' : 'false'
    });
  }

  /**
   * Lee la preferencia guardada al abrir la app
   */
  private async cargarTemaGuardado() {
    const { value } = await Preferences.get({ key: 'darkMode' });
    if (value === 'true') {
      this.isDarkMode.set(true);
    } else if (value === null) {
      // Si es la primera vez que abre la app, respetamos el tema del sistema
      const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(prefiereOscuro);
    }
  }

  /**
   * Aplica las clases al <html> para que Tailwind e Ionic reaccionen
   */
  private aplicarTemaEnHTML(isDark: boolean) {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark', 'ion-palette-dark');
    } else {
      html.classList.remove('dark', 'ion-palette-dark');
    }
  }

}
