import { afterEach, describe, expect, it, vi } from 'vitest';
import Account from '../src/views/Account.vue';
import { getAuthErrorMessage } from '../src/services/authErrors.js';

function createForm(overrides = {}) {
    return {
        email: 'usuario@example.com',
        password: 'clave123',
        displayName: 'Usuario',
        mode: 'login',
        busy: false,
        errorMessage: '',
        successMessage: '',
        $refs: { emailInput: { validity: { typeMismatch: false } } },
        firebaseService: {
            signInWithEmail: vi.fn().mockResolvedValue(),
            registerWithEmail: vi.fn().mockResolvedValue(),
            initializeAuthState: vi.fn().mockResolvedValue(),
            saveUserProfile: vi.fn().mockResolvedValue()
        },
        loadProfile: vi.fn().mockResolvedValue(),
        ...overrides
    };
}

describe('mensajes de autenticación', () => {
    afterEach(() => vi.restoreAllMocks());

    it.each([
        'auth/invalid-credential',
        'auth/invalid-login-credentials',
        'auth/wrong-password',
        'auth/user-not-found'
    ])('explica el error de credenciales para %s sin distinguir correo y contraseña', code => {
        expect(getAuthErrorMessage({ code })).toBe(
            'El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.'
        );
    });

    it.each([
        ['auth/invalid-email', 'Ingresá un correo electrónico válido.'],
        ['auth/email-already-in-use', 'Ya existe una cuenta con ese correo. Iniciá sesión o usá otro correo.'],
        ['auth/weak-password', 'La contraseña no cumple los requisitos de seguridad. Elegí una contraseña más segura.'],
        ['auth/user-disabled', 'Esta cuenta está deshabilitada. Contactá al administrador.'],
        ['auth/too-many-requests', 'Demasiados intentos. Esperá unos minutos e intentá nuevamente.'],
        ['auth/network-request-failed', 'No se pudo conectar. Verificá tu conexión a internet e intentá nuevamente.'],
        ['auth/operation-not-allowed', 'El acceso con correo y contraseña no está habilitado. Contactá al administrador.']
    ])('traduce %s', (code, message) => {
        expect(getAuthErrorMessage({ code })).toBe(message);
    });

    it('ofrece un mensaje general para errores desconocidos sin mostrar detalles técnicos', () => {
        expect(getAuthErrorMessage({ code: 'auth/unknown', message: 'Firebase: technical error' }))
            .toBe('No se pudo completar la operación. Intentá nuevamente más tarde.');
        expect(getAuthErrorMessage(null)).toBe('No se pudo completar la operación. Intentá nuevamente más tarde.');
    });

    it('muestra el error de credenciales en el formulario y permite reintentar', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const form = createForm();
        form.firebaseService.signInWithEmail.mockRejectedValueOnce({ code: 'auth/invalid-credential' });

        await Account.methods.submitAuth.call(form);

        expect(form.errorMessage).toBe('El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.');
        expect(form.busy).toBe(false);
        expect(form.password).toBe('clave123');
        expect(form.loadProfile).not.toHaveBeenCalled();

        await Account.methods.submitAuth.call(form);

        expect(form.errorMessage).toBe('');
        expect(form.successMessage).toBe('Sesión iniciada correctamente.');
        expect(form.password).toBe('');
        expect(form.loadProfile).toHaveBeenCalledOnce();
    });

    it('rechaza un correo inválido sin llamar a Firebase', async () => {
        const form = createForm({
            email: 'correo-invalido',
            $refs: { emailInput: { validity: { typeMismatch: true } } }
        });

        await Account.methods.submitAuth.call(form);

        expect(form.errorMessage).toBe('Ingresá un correo electrónico válido.');
        expect(form.firebaseService.signInWithEmail).not.toHaveBeenCalled();
    });

    it('mantiene las validaciones de campos obligatorios y contraseña de registro', async () => {
        const form = createForm({ mode: 'register', displayName: '' });
        await Account.methods.submitAuth.call(form);
        expect(form.errorMessage).toBe('Completá todos los campos requeridos.');

        form.displayName = 'Usuario';
        form.password = '12345';
        await Account.methods.submitAuth.call(form);
        expect(form.errorMessage).toBe('La contraseña debe tener al menos 6 caracteres.');
        expect(form.firebaseService.registerWithEmail).not.toHaveBeenCalled();
    });

    it('rechaza nombres con caracteres inválidos antes de consultar Firebase', async () => {
        const form = createForm({ mode: 'register', displayName: 'Usuario @ nombre' });

        await Account.methods.submitAuth.call(form);

        expect(form.errorMessage).toBe("El nombre sólo admite letras, números, espacios y los signos . , ' ( ) -");
        expect(form.firebaseService.registerWithEmail).not.toHaveBeenCalled();
    });

    it('muestra un mensaje de registro cuando el correo ya está en uso', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const form = createForm({ mode: 'register' });
        form.firebaseService.registerWithEmail.mockRejectedValue({ code: 'auth/email-already-in-use' });

        await Account.methods.submitAuth.call(form);

        expect(form.errorMessage).toBe('Ya existe una cuenta con ese correo. Iniciá sesión o usá otro correo.');
        expect(form.busy).toBe(false);
        expect(form.firebaseService.saveUserProfile).not.toHaveBeenCalled();
    });
});
