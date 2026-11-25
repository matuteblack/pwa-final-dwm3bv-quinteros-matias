import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { initAutoSync, addToSyncQueue } from './services/autoSync.js'
import { firebaseConfig, isFirebaseConfigured } from './services/firebaseConfig.js'

const STORAGE_KEY = 'recipes';

if (!localStorage.getItem(STORAGE_KEY)) {
    const recipes = [
        {
            id: 1,
            title: 'Bife de Chorizo con papas',
            description: 'Clásico corte Argentino, servido con papas.',
            imgUrl: '/img/bifedechorizo.jpg',
            ingredients: [
                '1 bife de chorizo',
                '3 papas medianas',
                'Aceite de oliva',
                'Sal',
                'Pimienta'
            ],
            steps: [
                'Pelar y cortar las papas en rodajas.',
                'Hervir las papas hasta que estén tiernas.',
                'Salpimentar el bife de chorizo y dorarlo en una sartén.',
                'Hornear las papas con un poco de aceite hasta que estén doradas.',
                'Servir el bife con las papas al costado.'
            ]
        },
        {
            id: 2,
            title: 'Pizza Napoletana',
            description: 'Una verdadera delicia de la cocina italiana.',
            imgUrl: '/img/pizzanapoletana.jpg',
            ingredients: [
                '500 g de harina 000',
                '300 ml de agua',
                '25 g de levadura fresca',
                '1 cucharadita de sal',
                '200 ml de salsa de tomate',
                '200 g de mozzarella',
                'Hojas de albahaca fresca',
                'Aceite de oliva'
            ],
            steps: [
                'Preparar la masa con harina, agua, sal y levadura.',
                'Dejar reposar la masa durante 2 horas.',
                'Estirar la masa y colocar salsa de tomate.',
                'Agregar mozzarella y hojas de albahaca fresca.',
                'Hornear a temperatura alta durante 10-12 minutos.'
            ]
        },
        {
            id: 3,
            title: 'Pollo al Curry',
            description: 'Jugoso pollo sabrosamente condimentado y picante.',
            imgUrl: '/img/polloalcurry.jpg',
            ingredients: [
                '500 g de pechuga de pollo',
                '1 cebolla',
                '2 dientes de ajo',
                '1 trozo de jengibre',
                '1 cucharada de pasta de curry',
                '400 ml de leche de coco',
                'Aceite vegetal',
                'Sal y pimienta',
                'Arroz blanco cocido (para acompañar)'
            ],
            steps: [
                'Cortar el pollo en trozos pequeños.',
                'Saltear cebolla, ajo y jengibre en una sartén.',
                'Agregar el pollo y cocinar hasta que esté dorado.',
                'Incorporar leche de coco y pasta de curry.',
                'Cocinar a fuego lento durante 20 minutos y servir con arroz.'
            ]
        }
    ];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    
    // Agregar recetas iniciales a la cola para la primera sincronización con la base de datos
    recipes.forEach(recipe => {
        addToSyncQueue('insert', recipe.id, recipe);
    });
    
    console.log('Initial recipes added to localStorage and sync queue');
}

createApp(App).use(router).mount('#app')

// Inicializar la sincronización automática después de crear las recetas iniciales
initAutoSync();

// =========================================
// REGISTRO DEL SERVICE WORKER
// =========================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        const serviceWorkerUrl = new URL(`${import.meta.env.BASE_URL}service-worker.js`, window.location.origin);
        if (isFirebaseConfigured) {
            serviceWorkerUrl.searchParams.set('firebaseConfig', JSON.stringify(firebaseConfig));
        }

        navigator.serviceWorker.register(serviceWorkerUrl)
            .then((registration) => {
                console.log('[SW] Registered successfully:', registration);
                
                // Buscar actualizaciones periódicamente
                setInterval(() => {
                    registration.update();
                }, 60000); // Buscar cada minuto
                
                // Escuchar un nuevo service worker
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'activated') {
                            console.log('[SW] New service worker activated');
                            // Opcional: notificar al usuario sobre la actualización
                            window.dispatchEvent(new Event('sw-updated'));
                        }
                    });
                });
            })
            .catch((error) => {
                console.error('[SW] Registration failed:', error);
            });
    });
} else {
    console.warn('Service Workers not supported in this browser');
}