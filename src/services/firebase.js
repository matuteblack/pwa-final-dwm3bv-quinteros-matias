import { getApp, getApps, initializeApp } from 'firebase/app';
import {
    createUserWithEmailAndPassword,
    getAuth,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from 'firebase/auth';
import {
    doc,
    getDoc,
    getFirestore,
    serverTimestamp,
    setDoc
} from 'firebase/firestore';
import {
    getMessaging,
    getToken,
    isSupported,
    onMessage
} from 'firebase/messaging';
import { reactive } from 'vue';
import { firebaseConfig, isFirebaseConfigured, vapidKey } from './firebaseConfig.js';

const firebaseApp = isFirebaseConfigured
    ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
    : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const database = firebaseApp ? getFirestore(firebaseApp) : null;
const FIRESTORE_OPERATION_TIMEOUT_MS = 10000;
const accountState = reactive({
    ready: !isFirebaseConfigured,
    user: null
});

let authStatePromise = null;

function waitForFirestore(operation, action) {
    let timeoutId;
    const timeout = new Promise((resolve, reject) => {
        timeoutId = setTimeout(() => {
            reject(new Error(`Firestore no confirmó la operación de ${action} en 10 segundos. Verificá que Firestore esté creado, que las reglas estén publicadas y que haya conexión.`));
        }, FIRESTORE_OPERATION_TIMEOUT_MS);
    });

    return Promise.race([operation, timeout]).finally(() => clearTimeout(timeoutId));
}

export function initializeAuthState() {
    if (!isFirebaseConfigured) {
        return Promise.resolve(null);
    }
    if (!authStatePromise) {
        authStatePromise = new Promise((resolve, reject) => {
            onAuthStateChanged(auth, user => {
                accountState.user = user;
                accountState.ready = true;
                resolve(user);
            }, error => {
                accountState.ready = true;
                reject(error);
            });
        });
    }
    return authStatePromise;
}

async function writeUserProfile(user, profile, create = false) {
    const userRef = doc(database, 'users', user.uid);
    const userData = {
        displayName: profile.displayName.trim(),
        email: user.email,
        updatedAt: serverTimestamp()
    };
    if (create) {
        userData.createdAt = serverTimestamp();
    }
    await waitForFirestore(setDoc(userRef, userData, { merge: true }), 'guardar el perfil');
}

export async function registerWithEmail(email, password, displayName) {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(credential.user, { displayName: displayName.trim() });
    return credential.user;
}

export async function signInWithEmail(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
}

export async function getUserProfile() {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('Iniciá sesión para consultar tu perfil.');
    }

    const snapshot = await waitForFirestore(getDoc(doc(database, 'users', user.uid)), 'consultar el perfil');
    return snapshot.data() || null;
}

export async function saveUserProfile(displayName, create = false) {
    const user = auth.currentUser;
    if (!user) {
        throw new Error('Iniciá sesión para guardar tu perfil.');
    }

    const normalizedName = displayName.trim();
    await updateProfile(user, { displayName: normalizedName });
    await writeUserProfile(user, { displayName: normalizedName }, create);
    accountState.user = user;
    return user;
}

export async function signOutAccount() {
    await signOut(auth);
}

export async function enablePushNotifications() {
    if (!isFirebaseConfigured) {
        throw new Error('Firebase no está configurado.');
    }
    if (!vapidKey) {
        throw new Error('Falta configurar VITE_FIREBASE_VAPID_KEY.');
    }
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
        throw new Error('Este navegador no admite notificaciones push.');
    }

    const permissionRequest = Notification.requestPermission();
    if (!await isSupported()) {
        throw new Error('Firebase Messaging no está disponible en este navegador.');
    }
    const permission = await permissionRequest;
    if (permission !== 'granted') {
        throw new Error('Se denegó el permiso para mostrar notificaciones.');
    }

    const registration = await navigator.serviceWorker.ready;
    const messaging = getMessaging(firebaseApp);
    const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration
    });
    if (!token) {
        throw new Error('Firebase no devolvió un token de notificaciones.');
    }

    const user = auth.currentUser;
    if (!user) {
        throw new Error('Iniciá sesión para activar las notificaciones.');
    }

    await waitForFirestore(setDoc(doc(database, 'users', user.uid), {
        fcmToken: token,
        fcmTokenUpdatedAt: serverTimestamp()
    }, { merge: true }), 'guardar las preferencias de notificación');
    return token;
}

export async function listenForForegroundMessages() {
    if (!isFirebaseConfigured || !await isSupported()) {
        return () => {};
    }

    const messaging = getMessaging(firebaseApp);
    return onMessage(messaging, payload => {
        window.dispatchEvent(new CustomEvent('firebase-notification', {
            detail: {
                title: payload.notification?.title || 'Reciper',
                body: payload.notification?.body || 'Tenés una nueva notificación.',
                image: payload.notification?.image || payload.data?.image || null
            }
        }));
    });
}

export { accountState, isFirebaseConfigured };
