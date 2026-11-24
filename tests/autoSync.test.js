import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installBrowserGlobals } from './helpers/browserGlobals.js';

const recipe = {
    title: 'Tarta de manzana',
    description: 'Una receta sencilla.',
    ingredients: ['2 manzanas'],
    steps: ['Cortar las manzanas.']
};

describe('cola y sincronización', () => {
    beforeEach(() => {
        installBrowserGlobals();
        vi.resetModules();
    });

    it('consolida acciones de una receta conservando su estado final', async () => {
        const { addToSyncQueue, getSyncQueue } = await import('../src/services/autoSync.js');

        addToSyncQueue('insert', 1, { ...recipe, id: 1 });
        addToSyncQueue('update', 1, { ...recipe, id: 1, title: 'Tarta mejorada' });
        expect(getSyncQueue()).toMatchObject([
            { recipe_id: 1, action: 'insert', data: { title: 'Tarta mejorada' } }
        ]);

        addToSyncQueue('delete', 1);
        expect(getSyncQueue()).toEqual([]);

        addToSyncQueue('update', 2, { ...recipe, id: 2 });
        addToSyncQueue('delete', 2);
        expect(getSyncQueue()).toMatchObject([{ recipe_id: 2, action: 'delete' }]);
    });

    it('mantiene los cambios en localStorage sin conexión', async () => {
        const { addToSyncQueue, getSyncQueue } = await import('../src/services/autoSync.js');

        addToSyncQueue('insert', 7, { ...recipe, id: 7 });

        expect(getSyncQueue()).toHaveLength(1);
        expect(JSON.parse(localStorage.getItem('pending_actions'))[0].action).toBe('insert');
    });

    it('sincroniza automáticamente una receta guardada cuando vuelve a estar online', async () => {
        let scheduledSync;
        window.setTimeout = callback => {
            scheduledSync = callback;
            return 1;
        };
        navigator.onLine = true;
        const fetch = vi.fn(async (_url, options) => {
            const actions = JSON.parse(options.body).actions;
            return new Response(JSON.stringify({
                success: true,
                processed: actions.length,
                results: actions.map(action => ({ ...action, status: 'ok', errors: {} }))
            }), { status: 200 });
        });
        vi.stubGlobal('fetch', fetch);

        const { saveRecipe } = await import('../src/services/recipes.js');
        const { getSyncQueue, syncState } = await import('../src/services/autoSync.js');
        saveRecipe({ ...recipe });

        expect(scheduledSync).toBeTypeOf('function');
        expect(getSyncQueue()).toHaveLength(1);
        scheduledSync();
        await vi.waitFor(() => expect(syncState.pending).toBe(0));

        expect(fetch).toHaveBeenCalledOnce();
        expect(JSON.parse(fetch.mock.calls[0][1].body).actions[0].action).toBe('insert');
    });

    it('envía acciones por POST y elimina la cola solo tras su confirmación', async () => {
        const fetch = vi.fn(async (_url, options) => {
            expect(options.method).toBe('POST');
            const actions = JSON.parse(options.body).actions;
            return new Response(JSON.stringify({
                success: true,
                processed: actions.length,
                results: actions.map(action => ({ ...action, status: 'ok', errors: {} }))
            }), { status: 200 });
        });
        vi.stubGlobal('fetch', fetch);

        const { addToSyncQueue, getSyncQueue, processSyncQueue } =
            await import('../src/services/autoSync.js');
        addToSyncQueue('insert', 8, { ...recipe, id: 8 });
        navigator.onLine = true;

        await expect(processSyncQueue()).resolves.toBe(true);
        expect(fetch).toHaveBeenCalledOnce();
        expect(getSyncQueue()).toEqual([]);
    });

    it('conserva acciones fallidas y no reportadas y permite reintentarlas', async () => {
        let attempt = 0;
        const fetch = vi.fn(async (_url, options) => {
            const actions = JSON.parse(options.body).actions;
            attempt += 1;
            const results = attempt === 1
                ? actions.slice(0, 2).map((action, index) => ({
                    ...action,
                    status: index === 0 ? 'ok' : 'failed',
                    errors: {}
                }))
                : actions.map(action => ({ ...action, status: 'ok', errors: {} }));
            return new Response(JSON.stringify({
                success: attempt > 1,
                processed: results.filter(result => result.status === 'ok').length,
                results
            }), { status: 200 });
        });
        vi.stubGlobal('fetch', fetch);

        const { addToSyncQueue, getSyncQueue, processSyncQueue } =
            await import('../src/services/autoSync.js');
        [11, 12, 13].forEach(id => addToSyncQueue('insert', id, { ...recipe, id }));
        navigator.onLine = true;

        await expect(processSyncQueue()).resolves.toBe(false);
        expect(getSyncQueue().map(action => action.recipe_id)).toEqual([12, 13]);

        await expect(processSyncQueue()).resolves.toBe(true);
        expect(getSyncQueue()).toEqual([]);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('conserva la cola e informa el error si falla la petición', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
        const dispatchEvent = vi.fn();
        window.dispatchEvent = dispatchEvent;

        const { addToSyncQueue, getSyncQueue, processSyncQueue } =
            await import('../src/services/autoSync.js');
        addToSyncQueue('insert', 14, { ...recipe, id: 14 });
        navigator.onLine = true;

        await expect(processSyncQueue()).resolves.toBe(false);
        expect(getSyncQueue()).toHaveLength(1);
        expect(dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({
            type: 'sync-error'
        }));
    });

    it('quita un rechazo de validación de la cola y reporta el campo inválido', async () => {
        navigator.onLine = true;
        const dispatchEvent = vi.fn();
        window.dispatchEvent = dispatchEvent;
        vi.stubGlobal('fetch', vi.fn(async (_url, options) => {
            const [action] = JSON.parse(options.body).actions;
            return new Response(JSON.stringify({
                success: false,
                processed: 0,
                results: [{
                    ...action,
                    status: 'rejected',
                    errors: { title: 'El título contiene caracteres no permitidos.' }
                }]
            }), { status: 200 });
        }));

        const { addToSyncQueue, getSyncQueue, processSyncQueue } =
            await import('../src/services/autoSync.js');
        addToSyncQueue('insert', 15, { ...recipe, id: 15, title: 'Tarta @ especial' });
        navigator.onLine = true;

        await expect(processSyncQueue()).resolves.toBe(false);
        expect(getSyncQueue()).toEqual([]);
        expect(dispatchEvent.mock.calls[0][0].detail).toMatchObject({
            message: expect.stringContaining('rechazó'),
            details: ['"Tarta @ especial" - Título: El título contiene caracteres no permitidos.']
        });
    });

    it('obtiene recetas remotas por GET y rechaza respuestas HTTP inválidas', async () => {
        const fetch = vi.fn()
            .mockResolvedValueOnce(new Response(JSON.stringify({
                success: true,
                recipes: [{ id: 3, title: 'Receta remota' }]
            }), { status: 200 }))
            .mockResolvedValueOnce(new Response('server error', { status: 503 }));
        vi.stubGlobal('fetch', fetch);

        const { getRemoteRecipes } = await import('../src/services/autoSync.js');
        await expect(getRemoteRecipes()).resolves.toEqual([{ id: 3, title: 'Receta remota' }]);
        await expect(getRemoteRecipes()).rejects.toThrow('HTTP error! status: 503');
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
