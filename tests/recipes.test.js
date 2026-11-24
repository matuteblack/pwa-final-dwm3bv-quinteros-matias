import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installBrowserGlobals } from './helpers/browserGlobals.js';

describe('persistencia local de recetas', () => {
    beforeEach(() => {
        installBrowserGlobals();
        vi.resetModules();
    });

    it('crea, consulta, actualiza y elimina recetas conservando la cola offline', async () => {
        const { saveRecipe, getAllRecipes, getRecipeById, updateRecipe, deleteRecipe } =
            await import('../src/services/recipes.js');
        const { getSyncQueue } = await import('../src/services/autoSync.js');

        const recipe = {
            title: 'Tarta de manzana',
            description: 'Una receta sencilla.',
            ingredients: ['2 manzanas'],
            steps: ['Cortar las manzanas.']
        };
        saveRecipe(recipe);
        const id = recipe.id;

        expect(getRecipeById(id)).toMatchObject({ title: 'Tarta de manzana' });
        expect(JSON.parse(localStorage.getItem('recipes'))).toHaveLength(1);
        expect(getSyncQueue()).toMatchObject([{ action: 'insert', recipe_id: id }]);

        updateRecipe({ ...recipe, id, title: 'Tarta mejorada' });
        expect(getRecipeById(id).title).toBe('Tarta mejorada');
        expect(getSyncQueue()).toMatchObject([
            { action: 'insert', recipe_id: id, data: { title: 'Tarta mejorada' } }
        ]);

        deleteRecipe(id);
        expect(getAllRecipes()).toEqual([]);
        expect(getSyncQueue()).toEqual([]);
    });

    it('mezcla recetas remotas respetando modificaciones y eliminaciones locales pendientes', async () => {
        localStorage.setItem('recipes', JSON.stringify([
            { id: 1, title: 'Versión local', description: '', ingredients: [], steps: [] },
            { id: 2, title: 'Borrada localmente', description: '', ingredients: [], steps: [] }
        ]));
        localStorage.setItem('pending_actions', JSON.stringify([
            { recipe_id: 1, action: 'update', timestamp: 1 },
            { recipe_id: 2, action: 'delete', timestamp: 2 }
        ]));

        const { mergeRemoteRecipes } = await import('../src/services/recipes.js');
        const merged = mergeRemoteRecipes([
            { id: 1, title: 'Versión del servidor' },
            { id: 2, title: 'Borrada localmente' },
            { id: 3, title: 'Solo remota' }
        ]);

        expect(merged.map(recipe => [recipe.id, recipe.title])).toEqual([
            [1, 'Versión local'],
            [3, 'Solo remota']
        ]);
        expect(JSON.parse(localStorage.getItem('recipes'))).toEqual(merged);
    });
});
