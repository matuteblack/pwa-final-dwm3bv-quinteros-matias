const authErrorMessages = {
    'auth/invalid-credential': 'El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.',
    'auth/invalid-login-credentials': 'El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.',
    'auth/wrong-password': 'El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.',
    'auth/user-not-found': 'El correo o la contraseña son incorrectos. Revisalos e intentá nuevamente.',
    'auth/invalid-email': 'Ingresá un correo electrónico válido.',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Iniciá sesión o usá otro correo.',
    'auth/weak-password': 'La contraseña no cumple los requisitos de seguridad. Elegí una contraseña más segura.',
    'auth/user-disabled': 'Esta cuenta está deshabilitada. Contactá al administrador.',
    'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos e intentá nuevamente.',
    'auth/network-request-failed': 'No se pudo conectar. Verificá tu conexión a internet e intentá nuevamente.',
    'auth/operation-not-allowed': 'El acceso con correo y contraseña no está habilitado. Contactá al administrador.'
};

export function getAuthErrorMessage(error) {
    if (Object.hasOwn(authErrorMessages, error?.code)) {
        return authErrorMessages[error.code];
    }
    return 'No se pudo completar la operación. Intentá nuevamente más tarde.';
}
