import { addToSyncQueue, getSyncQueue } from './autoSync.js';

const STORAGE_KEY = 'recipes';

/**
 * Retorna todas las recetas
 * @returns { data }
 */
export function getAllRecipes() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

/**
 * Retorna una receta por ID
 * @param { number } id 
 * @returns { Object|null }
 */
export function getRecipeById(id) {
    return getAllRecipes().find(r => r.id === Number(id));
}

/**
 * Combina las recetas del servidor con las locales y deja el resultado en localStorage,
 * de modo que listado, detalle y edición lean de la misma fuente.
 * Los cambios pendientes de sincronizar prevalecen sobre lo que diga el servidor.
 * @param { Array } remoteRecipes
 * @returns { Array } recetas combinadas
 */
export function mergeRemoteRecipes(remoteRecipes) {
    const pending = new Map(getSyncQueue().map(item => [item.recipe_id, item.action]));
    const merged = new Map(getAllRecipes().map(recipe => [recipe.id, recipe]));

    remoteRecipes.forEach(recipe => {
        const action = pending.get(recipe.id);
        if (action === 'delete') {
            merged.delete(recipe.id);
        } else if (!action) {
            merged.set(recipe.id, recipe);
        }
    });

    const result = Array.from(merged.values());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    return result;
}

/**
 * Guarda una receta en localStorage
 * @param { Object } recipe 
 */
export function saveRecipe(recipe) {
    const recipes = getAllRecipes();
    recipe.id = Date.now();
    recipes.push(recipe);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    
    // Agregar a la cola de sincronización
    addToSyncQueue('insert', recipe.id, recipe);
}

/**
 * Actualiza una receta en localStorage
 * @param { Object } updatedRecipe 
 */
export function updateRecipe(updatedRecipe) {
    let recipes = getAllRecipes();
    recipes = recipes.map(r => (r.id === updatedRecipe.id ? updatedRecipe : r));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    
    // Agregar a la cola de sincronización
    addToSyncQueue('update', updatedRecipe.id, updatedRecipe);
}

/**
 * Elimina una receta por ID
 * @param { number } id 
 */
export function deleteRecipe(id) {
    const recipes = getAllRecipes().filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    
    // Agregar a la cola de sincronización
    addToSyncQueue('delete', id);
}
