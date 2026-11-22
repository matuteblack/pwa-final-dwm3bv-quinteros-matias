# Reciper

## Descripción del proyecto
Reciper es una app de recetas de comida, donde el usuario puede crear, editar y organizar sus recetas.

## Lógica aplicada
- El usuario puede realizar el ABM de recetas de manera offline. Los datos se guardan en localStorage en el item 'recipes'.
- Cuando ocurre una acción local de alta, baja o modificación, ésta se guarda como pendiente de sincronización en el item 'pending_actions'.
- Al recuperar la conexión o recargar la página, se ejecutan por fetch las acciones pendientes para reflejar los cambios en la base de datos.

## Notas y observaciones
- El proyecto cuenta con 3 recetas de ejemplo, que se agregan a localStorage y a la cola de sincronización al inicializar la app. El navegador debe detectar el evento 'online' o se debe recargar la página para que los ejemplos sean insertados en la base de datos.
- El proyecto sincroniza los datos de localStorage con la base de datos, pero el frontend sólo consume los datos desde localStorage.
- Las imágenes de las recetas de ejemplo están precargadas desde la carpeta **public/img**, pero el sistema contempla cargarlas desde ahí o desde localStorage si está disponible.

## Instrucciones para levantar la aplicación
1. Configurar las constantes del archivo **config/database.php**
    - define('DB_HOST', 'localhost');
    - define('DB_NAME', 'reciper_db');
    - define('DB_USER', 'root');
    - define('DB_PASS', '');
    - define('DB_CHARSET', 'utf8mb4');

2. Configurar el endpoint a la carpeta **server/api** en **services/autoSync.js**
    - const API_BASE_URL = 'http://localhost/reciper/server/api'

3. Iniciar los servicios apache y mysql con XAMPP o similar

4. Correr el sql script **database.sql** para levantar la base

5. Iniciar el servidor de desarrollo
    - npm run dev

6. Abrir en el navegador el servidor de desarrollo
    - localhost:5173