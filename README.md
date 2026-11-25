# Reciper

## Descripción del proyecto
Reciper es una PWA de recetas de cocina, donde el usuario puede crear, editar, ver y eliminar sus recetas, incluso sin conexión.

## Tecnologías
- Frontend: Vue 3, Vue Router, Tailwind CSS 4 y Vite.
- Backend: PHP (PDO) y MySQL, ejecutados con XAMPP o similar.
- Firebase: Authentication con correo y contraseña, perfil en Firestore y notificaciones web con FCM.
- PWA: Service Worker propio (`public/service-worker.js`) y manifiesto (`public/manifest.json`).

## Estructura del proyecto
- `src/`: aplicación Vue (vistas, componentes, router y servicios).
  - `src/services/recipes.js`: ABM de recetas sobre localStorage.
  - `src/services/autoSync.js`: cola de sincronización y llamadas a la API.
  - `src/services/firebase.js`: autenticación, perfil Firestore y mensajería FCM.
- `public/`: Service Worker, manifiesto e imágenes de las recetas de ejemplo.
- `firestore.rules`: reglas de acceso al perfil del usuario autenticado.
- `server/api/`: endpoints PHP (`recipes.php` por GET y `process-queue.php` por POST).
- `server/config/`: conexión a la base (`database.php`) y script de creación (`database.sql`).

## Lógica aplicada
- El ABM de recetas funciona offline. Los datos se guardan en localStorage en el item `recipes`.
- Cada alta, baja o modificación local se registra como acción pendiente en el item `pending_actions`.
- Al iniciar la app con conexión o al recuperarla (evento `online`), las acciones pendientes se envían por POST a `process-queue.php`, que las valida y las refleja en MySQL.
- El listado de recetas consulta por GET a `recipes.php`. Se muestran las recetas locales y se agregan las del servidor que no existan localmente. Si el servidor no responde, se informa al usuario y se muestran sólo las locales.
- Los errores de sincronización se muestran al usuario en un aviso en pantalla.
- La pantalla **Mi cuenta** permite registrarse/iniciar sesión con Firebase Authentication, editar el nombre guardado en Firestore y activar notificaciones FCM.
- La autenticación no bloquea la gestión local de recetas; Firebase requiere configuración para habilitar las funciones de cuenta y push.
- El Service Worker precachea el shell de la app (`index.html`, manifiesto, ícono, imágenes de ejemplo y los assets generados) para poder cargarla sin conexión.
- El botón "Instalar App" aparece cuando el navegador permite la instalación y se oculta una vez instalada.

## Notas y observaciones
- Al inicializar la app por primera vez se cargan 3 recetas de ejemplo en localStorage y en la cola de sincronización. Para que se inserten en la base, la app debe iniciar con conexión o recibir el evento `online`.
- Las imágenes de las recetas de ejemplo se sirven desde **public/img**; las recetas nuevas guardan la imagen en base64.
- El detalle y la edición de una receta leen desde localStorage.

## Requisitos
- Node.js y npm.
- XAMPP (Apache y MySQL) o un entorno equivalente con PHP y MySQL.

## Instrucciones para levantar la aplicación
1. Colocar el proyecto dentro de la carpeta pública de Apache (por ejemplo `C:\xampp\htdocs\PROYECTOS\pwa-final-dwm3bv-quinteros-matias`).

2. Instalar las dependencias:
    - `npm install`

3. Revisar las credenciales de **server/config/database.php** (valores por defecto de XAMPP):
    - `define('DB_HOST', 'localhost');`
    - `define('DB_NAME', 'reciper_db');`
    - `define('DB_USER', 'root');`
    - `define('DB_PASS', '');`
    - `define('DB_CHARSET', 'utf8mb4');`

4. Iniciar los servicios Apache y MySQL desde XAMPP.

5. Ejecutar el script **server/config/database.sql** para crear la base.
    - **Atención:** el script elimina y vuelve a crear la base `reciper_db`, por lo que borra los datos existentes.

6. Copiar **.env.example** como **.env.local** y ajustar `VITE_API_BASE_URL` si el proyecto no está en la ruta siguiente:
    - `http://localhost/PROYECTOS/pwa-final-dwm3bv-quinteros-matias/server/api`
    - Para habilitar Firebase, completar las variables `VITE_FIREBASE_*` con la configuración de una app web de Firebase y su clave pública VAPID:
    - En Firebase Console, habilitar Authentication con correo/contraseña y crear Firestore.
    - Publicar las reglas de **firestore.rules** en Firestore.
    - En Cloud Messaging, generar una clave de par VAPID y copiarla en `VITE_FIREBASE_VAPID_KEY`.
    - Reiniciar `npm run dev` o volver a compilar tras cambiar las variables.

7. Iniciar el servidor de desarrollo:
    - `npm run dev`

8. Abrir en el navegador:
    - `http://localhost:5173`

## Probar el modo PWA y offline
El Service Worker está pensado para probarse con la versión compilada:

1. `npm run build`
2. `npm run preview`
3. Abrir `http://localhost:4173`, esperar a que cargue con conexión y verificar en las herramientas de desarrollo (Application) que el Service Worker esté activo.
4. Activar el modo "Offline" y recargar: la app y las recetas guardadas deben seguir disponibles.
5. Crear o editar una receta sin conexión y volver a conectarse: los cambios pendientes se envían al servidor.
6. Para verificar la instalación, usar un navegador compatible; el botón "Instalar App" debe desaparecer una vez instalada.

## Scripts disponibles
- `npm run dev`: servidor de desarrollo.
- `npm run build`: compilación de producción en `dist/`.
- `npm run preview`: sirve la compilación de producción.
- `npm test`: ejecuta las pruebas automatizadas.