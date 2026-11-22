import { FIELD_LABELS } from './recipeValidation.js';

const DEFAULT_API_BASE_URL = 'http://localhost/PROYECTOS/pwa-final-dwm3bv-quinteros-matias/server/api';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
const QUEUE_ENDPOINT = `${API_BASE_URL}/process-queue.php`;
const RECIPES_ENDPOINT = `${API_BASE_URL}/recipes.php`;
const QUEUE_KEY = 'pending_actions';

// =========================================
// FUNCIONES DE GESTIÓN DE COLA
// =========================================

/**
 * Agregar acción a la cola de sincronización
 * @param {string} action - 'insert', 'update' o 'delete'
 * @param {number} recipeId - ID de la receta
 * @param {Object} data - Datos de la receta (para insert/update)
 */
export function addToSyncQueue(action, recipeId, data = null) {
    const queue = getSyncQueue();
    
    // Eliminar acciones existentes de esta receta para evitar duplicados
    const filteredQueue = queue.filter(item => item.recipe_id !== recipeId);
    
    // Agregar nueva acción
    filteredQueue.push({
        recipe_id: recipeId,
        action: action,
        data: data,
        timestamp: Date.now()
    });
    
    localStorage.setItem(QUEUE_KEY, JSON.stringify(filteredQueue));
    console.log(`Added ${action} action for recipe ${recipeId} to sync queue`);
}

/**
 * Obtener todas las acciones de sincronización pendientes
 * @returns {Array} Arreglo de acciones pendientes
 */
export function getSyncQueue() {
    const queue = localStorage.getItem(QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
}

/**
 * Limpiar la cola de sincronización
 */
export function clearSyncQueue() {
    localStorage.removeItem(QUEUE_KEY);
    console.log('Sync queue cleared');
}

/**
 * Eliminar una acción específica de la cola
 * @param {number} recipeId - ID de la receta que se eliminará
 */
export function removeFromSyncQueue(recipeId) {
    const queue = getSyncQueue();
    const filteredQueue = queue.filter(item => item.recipe_id !== recipeId);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(filteredQueue));
}

/**
 * Obtener el estado de la cola
 * @returns {Object} Estadísticas de la cola
 */
export function getQueueStatus() {
    const queue = getSyncQueue();
    return {
        total: queue.length,
        inserts: queue.filter(item => item.action === 'insert').length,
        updates: queue.filter(item => item.action === 'update').length,
        deletes: queue.filter(item => item.action === 'delete').length
    };
}

export async function getRemoteRecipes() {
    const response = await fetch(RECIPES_ENDPOINT);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    if (!result.success || !Array.isArray(result.recipes)) {
        throw new Error(result.error || 'Invalid recipes response');
    }

    return result.recipes;
}

function notifySyncError(message, details = []) {
    window.dispatchEvent(new CustomEvent('sync-error', { detail: { message, details } }));
}

/**
 * Quitar de la cola las acciones ya resueltas por el servidor.
 * Se compara también la marca de tiempo para no descartar cambios nuevos de la misma receta.
 * @param {Array} resolvedActions - Acciones aceptadas o rechazadas
 */
function removeResolvedActions(resolvedActions) {
    const isResolved = (item) => resolvedActions.some(
        (resolved) => resolved.recipe_id === item.recipe_id && resolved.timestamp === item.timestamp
    );
    localStorage.setItem(QUEUE_KEY, JSON.stringify(getSyncQueue().filter((item) => !isResolved(item))));
}

/**
 * Describir un rechazo del servidor indicando la receta y cada campo inválido
 * @param {Object} rejected - Resultado rechazado devuelto por la API
 * @param {Array} queue - Cola enviada, para recuperar el título de la receta
 * @returns {string[]} Una línea por campo inválido
 */
function describeRejection(rejected, queue) {
    const queued = queue.find((item) => item.recipe_id === rejected.recipe_id && item.timestamp === rejected.timestamp);
    const title = queued?.data?.title ? `"${queued.data.title}"` : 'Una receta';

    return Object.entries(rejected.errors).map(([field, message]) => {
        const label = FIELD_LABELS[field] || 'Receta';
        return `${title} - ${label}: ${message}`;
    });
}

// =========================================
// FUNCIONES DE PROCESAMIENTO DE SINCRONIZACIÓN
// =========================================

/**
 * Procesar cola de sincronización: sólo acciones pendientes
 * @returns {Promise<boolean>} Verdadero si todas las acciones fueron aceptadas por el servidor
 */
export async function processSyncQueue() {
    const queue = getSyncQueue();
    
    if (queue.length === 0) {
        console.log('No pending actions to sync');
        return true;
    }
    
    const status = getQueueStatus();
    console.log(`Processing ${status.total} pending actions:`, status);
    
    try {
        const response = await fetch(QUEUE_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ actions: queue })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        const results = Array.isArray(result.results) ? result.results : [];
        const rejected = results.filter((item) => item.status === 'rejected');
        const failed = results.filter((item) => item.status === 'failed');

        // Las acciones aceptadas y las rechazadas no se reintentan; las fallidas permanecen en la cola
        removeResolvedActions(results.filter((item) => item.status !== 'failed'));

        if (rejected.length > 0) {
            const details = rejected.flatMap((item) => describeRejection(item, queue));
            notifySyncError('El servidor rechazó algunos cambios porque los datos no son válidos. Corregí la receta y volvé a guardarla.', details);
        } else if (failed.length > 0) {
            notifySyncError('El servidor no pudo guardar algunos cambios. Se reintentará más tarde.');
        } else if (!result.success) {
            notifySyncError('No se pudieron sincronizar los cambios. Se reintentará cuando vuelva la conexión.');
        }

        if (result.success) {
            console.log(`Queue sync successful: ${result.processed} actions processed`);
        } else {
            console.error('Queue sync failed:', result);
        }

        return Boolean(result.success);
        
    } catch (error) {
        console.error('Queue sync error:', error);
        notifySyncError('No se pudo conectar con el servidor. Tus cambios siguen guardados en este dispositivo.');
        return false;
    }
}

/**
 * Inicializar la sincronización automática
 */
export function initAutoSync() {
    // Procesar la cola al recuperar conexión
    window.addEventListener('online', () => {
        console.log('Connection restored. Processing sync queue...');
        processSyncQueue();
    });
    
    // Registrar cuando se pierde la conexión
    window.addEventListener('offline', () => {
        console.log('Connection lost. Working offline...');
    });
    
    // Procesar inicialmente la cola si ya hay conexión
    if (navigator.onLine) {
        console.log('App started online. Processing sync queue...');
        processSyncQueue();
    }
}