import { addToSyncQueue } from './autoSync.js';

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
