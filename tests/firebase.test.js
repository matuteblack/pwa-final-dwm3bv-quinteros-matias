import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installBrowserGlobals } from './helpers/browserGlobals.js';

describe('configuración opcional de Firebase', () => {
    beforeEach(() => {
        installBrowserGlobals();
        for (const key of [
            'VITE_FIREBASE_API_KEY',
            'VITE_FIREBASE_AUTH_DOMAIN',
            'VITE_FIREBASE_PROJECT_ID',
            'VITE_FIREBASE_STORAGE_BUCKET',
            'VITE_FIREBASE_MESSAGING_SENDER_ID',
            'VITE_FIREBASE_APP_ID',
            'VITE_FIREBASE_VAPID_KEY'
        ]) {
            vi.stubEnv(key, '');
        }
        vi.resetModules();
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('mantiene disponible la aplicación cuando no hay proyecto configurado', async () => {
        const { accountState, initializeAuthState, isFirebaseConfigured } =
            await import('../src/services/firebase.js');

        expect(isFirebaseConfigured).toBe(false);
        expect(accountState.ready).toBe(true);
        await expect(initializeAuthState()).resolves.toBeNull();
    });
});
