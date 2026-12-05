# Checkmarket 🛒

**Checkmarket** es una aplicación móvil híbrida diseñada para gestionar listas de compras de forma sencilla y organizada. Permite a los usuarios crear listas por supermercado, agregar productos con su cantidad o peso, y marcar lo que ya han comprado. Además, ofrece la funcionalidad de trasladar productos no conseguidos a otras tiendas, optimizando la experiencia de compra.

## 🚀 Características Principales

-   **Autenticación sin contraseña (OTP):** Registro e inicio de sesión mediante un código de 6 dígitos enviado al correo electrónico. La sesión se mantiene activa de forma segura.
-   **Gestión de Tiendas (CRUD):** Crear, editar y eliminar supermercados o establecimientos. Los datos persisten para futuras compras.
-   **Listas de Compras:** Crear listas asociadas a una tienda específica. Validación para evitar múltiples listas activas en la misma tienda.
-   **Gestión de Productos:** Agregar productos con nombre y cantidad/peso. Editar y eliminar productos de la lista.
-   **Check de Compra:** Marcar productos como comprados con un contador dinámico que indica cuántos faltan.
-   **Traslado Inteligente:** Mover productos individuales a otra tienda. El sistema verifica si ya existe una lista activa en la tienda destino para fusionar los productos automáticamente.
-   **Finalización de Compra:** Al finalizar, la app advierte si quedan productos pendientes antes de borrar la lista.
-   **Modo Oscuro:** Interfaz adaptable con tema claro y oscuro, guardando la preferencia del usuario.
-   **Notificaciones:** Mensajes de éxito y error amigables para el usuario.
-   **Navegación por Tabs:** Barra de navegación inferior para alternar entre Tiendas y Compras.

## 🛠️ Tecnologías Utilizadas

-   **Frontend:** Angular 20 (Standalone Components) + Ionic 9 + Tailwind CSS v4.
-   **Backend / Base de Datos:** Supabase (PostgreSQL, Auth, RLS).
-   **Autenticación:** Supabase Auth (OTP por correo electrónico).
-   **Envío de Correos:** Resend (SMTP personalizado configurado en Supabase).
-   **Empaquetado Móvil:** Capacitor 8.
-   **Almacenamiento Seguro:** Capacitor Preferences (para guardar la sesión y el tema).
-   **Gestor de Paquetes:** pnpm.
-   **Compilación Android:** Android Studio (Rabbit 2 / Gradle 8.14.3).

## 📋 Requisitos Previos

Asegúrate de tener instalado:

-   **Node.js:** Versión 22 o superior (LTS).
-   **pnpm:** Gestor de paquetes (`npm install -g pnpm`).
-   **Ionic CLI:** (`npm install -g @ionic/cli`).
-   **Android Studio:** Versión Rabbit 2 (2026.2.2) o superior para compilar la app en Android.
-   **Cuenta en Supabase:** Para la base de datos y autenticación.
-   **Cuenta en Resend:** Para el envío de correos OTP (opcional, pero necesario para el flujo real en producción).

## ⚙️ Configuración del Proyecto

### 1\. Clonar el repositorio e instalar dependencias

git clone https://github.com/TU\_USUARIO/checkmarket-app.git

cd checkmarket-app

pnpm install

### 2\. Configurar las variables de entorno

Crea los archivos `src/environments/environment.ts` y `src/environments/environment.prod.ts` con tus credenciales de Supabase:

export const environment = {

production: false, // true para prod

supabaseUrl: 'TU\_SUPABASE\_URL',

supabaseKey: 'TU\_SUPABASE\_ANON\_KEY'

};

### 3\. Configurar Supabase

#### 3.1. Crear las tablas en Supabase

Ejecuta el siguiente script en el **SQL Editor** de tu proyecto de Supabase:

\-- 1. Tabla de Perfiles (se conecta con Auth)

CREATE TABLE public.profiles (

id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,

email TEXT UNIQUE NOT NULL,

created\_at TIMESTAMPTZ DEFAULT NOW()

);

  

\-- 2. Tabla de Mercados (Tiendas)

CREATE TABLE public.markets (

id UUID DEFAULT gen\_random\_uuid() PRIMARY KEY,

user\_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,

store\_name TEXT NOT NULL,

created\_at TIMESTAMPTZ DEFAULT NOW()

);

  

\-- 3. Tabla de Listas de Compras

CREATE TABLE public.shopping\_lists (

id UUID DEFAULT gen\_random\_uuid() PRIMARY KEY,

market\_id UUID REFERENCES public.markets(id) ON DELETE CASCADE NOT NULL,

user\_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,

status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed')),

created\_at TIMESTAMPTZ DEFAULT NOW(),

completed\_at TIMESTAMPTZ

);

  

\-- 4. Tabla de Productos

CREATE TABLE public.products (

id UUID DEFAULT gen\_random\_uuid() PRIMARY KEY,

list\_id UUID REFERENCES public.shopping\_lists(id) ON DELETE CASCADE NOT NULL,

name TEXT NOT NULL,

quantity TEXT,

status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'purchased')),

created\_at TIMESTAMPTZ DEFAULT NOW()

);

  

\-- 5. Trigger para crear perfil automáticamente al registrar usuario

CREATE OR REPLACE FUNCTION public.handle\_new\_user()

RETURNS TRIGGER AS $$

BEGIN

INSERT INTO public.profiles (id, email)

VALUES (new.id, new.email);

RETURN new;

END;

$$ LANGUAGE plpgsql SECURITY DEFINER;

  

CREATE TRIGGER on\_auth\_user\_created

AFTER INSERT ON auth.users

FOR EACH ROW EXECUTE PROCEDURE public.handle\_new\_user();

  

\-- 6. Activar RLS en todas las tablas

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.shopping\_lists ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

  

\-- 7. Políticas de Seguridad (RLS)

\-- Perfiles

CREATE POLICY "Users can view their own profile" ON public.profiles

FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles

FOR UPDATE USING (auth.uid() = id);

  

\-- Mercados

CREATE POLICY "Users can view their own markets" ON public.markets

FOR SELECT USING (auth.uid() = user\_id);

CREATE POLICY "Users can insert their own markets" ON public.markets

FOR INSERT WITH CHECK (auth.uid() = user\_id);

CREATE POLICY "Users can update their own markets" ON public.markets

FOR UPDATE USING (auth.uid() = user\_id);

CREATE POLICY "Users can delete their own markets" ON public.markets

FOR DELETE USING (auth.uid() = user\_id);

  

\-- Listas de Compras

CREATE POLICY "Users can view their own lists" ON public.shopping\_lists

FOR SELECT USING (auth.uid() = user\_id);

CREATE POLICY "Users can insert their own lists" ON public.shopping\_lists

FOR INSERT WITH CHECK (auth.uid() = user\_id);

CREATE POLICY "Users can update their own lists" ON public.shopping\_lists

FOR UPDATE USING (auth.uid() = user\_id);

CREATE POLICY "Users can delete their own lists" ON public.shopping\_lists

FOR DELETE USING (auth.uid() = user\_id);

  

\-- Productos (acceden a través de la lista)

CREATE POLICY "Users can view products of their own lists" ON public.products

FOR SELECT USING (

EXISTS (

SELECT 1 FROM public.shopping\_lists

WHERE shopping\_lists.id = products.list\_id AND shopping\_lists.user\_id = auth.uid()

)

);

CREATE POLICY "Users can insert products in their own lists" ON public.products

FOR INSERT WITH CHECK (

EXISTS (

SELECT 1 FROM public.shopping\_lists

WHERE shopping\_lists.id = products.list\_id AND shopping\_lists.user\_id = auth.uid()

)

);

CREATE POLICY "Users can update products of their own lists" ON public.products

FOR UPDATE USING (

EXISTS (

SELECT 1 FROM public.shopping\_lists

WHERE shopping\_lists.id = products.list\_id AND shopping\_lists.user\_id = auth.uid()

)

);

CREATE POLICY "Users can delete products of their own lists" ON public.products

FOR DELETE USING (

EXISTS (

SELECT 1 FROM public.shopping\_lists

WHERE shopping\_lists.id = products.list\_id AND shopping\_lists.user\_id = auth.uid()

)

);

#### 3.2. Configurar el envío de correos (OTP)

1.  En Supabase, ve a **Authentication** > **Emails** y activa **Custom SMTP**.
2.  Si usas **Resend** (recomendado), configura:
3.  -   **Host:** `smtp.resend.com`
    -   **Port:** `465`
    -   **Username:** `resend`
    -   **Password:** Tu API Key de Resend.
    -   **Sender email:** `onboarding@resend.dev` (o tu dominio verificado).
    -   **Sender name:** `Checkmarket`.
4.  Edita la plantilla de **Magic Link** y asegúrate de incluir la variable `{{ .Token }}` para que el correo envíe el código de 6 dígitos.
5.  Ejecutar la app en el navegador : ionic serve

### 📱 Compilación para Android

### 1\. Compilar el código web

pnpm run build

### 2\. Sincronizar con Capacitor

npx cap sync

### 3\. Abrir Android Studio

npx cap open android

### 4\. Configuración en Android Studio

-   **Versión de Gradle:** Asegúrate de que el Gradle Wrapper esté en la versión **8.14.3** (`android/gradle/wrapper/gradle-wrapper.properties`).
-   **Android Gradle Plugin (AGP):** Usa la versión **8.13.0** (puedes actualizarlo desde **Tools > AGP Upgrade Assistant**).
-   **Gradle JDK:** Selecciona **Java 21** en **File > Settings > Build, Execution, Deployment > Build Tools > Gradle**.

### 5\. Ejecutar en el dispositivo

1.  Conecta tu celular Android con la Depuración USB activada.
2.  En Android Studio, selecciona tu dispositivo en la barra superior.
3.  Haz clic en el botón **Play** (▶️) para compilar e instalar.

### 6\. Generar el APK firmado (para distribución)

Si quieres generar un APK para compartir o subir a Google Play, en Android Studio ve a **Build > Generate Signed Bundle / APK...** y sigue el asistente.

## 📂 Estructura del Proyecto

src/

├── app/

│ ├── core/ # Servicios globales (Supabase, Guards, Notificaciones)

│ ├── shared/ # Componentes reutilizables (Tabs, Theme Toggle, Confirm Modal)

│ ├── features/

│ │ ├── auth/ # Autenticación (Login, OTP, Repositorio, Servicio)

│ │ ├── markets/ # Gestión de tiendas (CRUD)

│ │ ├── shopping/ # Listas de compras

│ │ └── products/ # Productos (detalle de lista, agregar, editar, trasladar)

│ └── app.routes.ts # Configuración de rutas

├── environments/ # Credenciales de Supabase

├── global.scss # Estilos globales (Tailwind, modo oscuro)

└── main.ts # Punto de entrada

## 🔒 Seguridad

-   **Row Level Security (RLS):** Todas las tablas tienen políticas que garantizan que cada usuario solo pueda ver y modificar sus propios datos.
-   **Sesión Persistente:** La sesión se guarda de forma segura en el dispositivo mediante `@capacitor/preferences`.
-   **Guest Guard:** Evita que un usuario logueado acceda a las pantallas de Login u OTP.
-   **Auth Guard:** Protege las rutas internas de la app, redirigiendo al Login si no hay sesión activa.

## 🎨 Personalización

-   **Colores:** Puedes modificar la paleta de colores en el archivo `tailwind.config.js` o directamente en las clases de Tailwind.
-   **Modo Oscuro:** El modo oscuro se activa con la clase `dark` en el elemento `<html>` y se gestiona desde el `ThemeService`.
-   **Iconos:** Los íconos se registran manualmente usando `addIcons` de `ionicons` en cada componente que los utilice.

## 📝 Notas Adicionales

-   **Manejo de Errores:** La app cuenta con notificaciones amigables para errores de red y validaciones de formularios.
-   **Rendimiento:** Se utiliza "Optimistic UI" para que las acciones (como agregar un producto) se reflejen instantáneamente en la interfaz.
-   **Splash Screen:** Configurado para mostrar el ícono de la app en Android 12+ y la imagen de splash en versiones anteriores.
