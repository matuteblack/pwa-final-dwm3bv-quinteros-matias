<template>
    <div class="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-14">
        <main class="mx-auto max-w-5xl">
            <header class="mb-8">
                <p class="text-sm font-semibold uppercase tracking-wide text-blue-700">Reciper</p>
                <h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Mi cuenta</h1>
                <p class="mt-2 max-w-2xl text-slate-600">Administrá tu perfil y las preferencias de notificaciones.</p>
            </header>

            <div v-if="!isFirebaseConfigured" class="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900" role="status">
                Firebase todavía no está configurado. Completá las variables `VITE_FIREBASE_*` del archivo `.env.local` y reiniciá Vite.
            </div>

            <div v-else-if="!accountState.ready" class="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600 shadow-sm" role="status">
                Cargando cuenta...
            </div>

            <template v-else-if="!accountState.user">
                <div class="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
                    <section class="bg-gradient-to-br from-blue-700 to-indigo-800 p-8 text-white sm:p-10">
                        <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15" aria-hidden="true">
                            <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 8a7 7 0 0 0-14 0" />
                            </svg>
                        </div>
                        <h2 class="mt-8 text-2xl font-semibold">{{ mode === 'login' ? 'Qué bueno verte de nuevo' : 'Creá tu espacio en Reciper' }}</h2>
                        <p class="mt-3 leading-7 text-blue-100">
                            Iniciá sesión para administrar tu perfil y recibir notificaciones. Tus recetas siguen disponibles aunque uses la app sin una cuenta.
                        </p>
                    </section>

                    <section class="p-6 sm:p-10">
                        <div class="flex rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Acceso a la cuenta">
                            <button
                                type="button"
                                role="tab"
                                :aria-selected="mode === 'login'"
                                class="flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition"
                                :class="mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'"
                                @click="setMode('login')"
                            >Iniciar sesión</button>
                            <button
                                type="button"
                                role="tab"
                                :aria-selected="mode === 'register'"
                                class="flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition"
                                :class="mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'"
                                @click="setMode('register')"
                            >Crear cuenta</button>
                        </div>

                        <form class="mt-7 space-y-5" @submit.prevent="submitAuth" novalidate>
                            <label v-if="mode === 'register'" class="block text-sm font-medium text-slate-700">
                                Nombre
                                <input v-model.trim="displayName" required maxlength="80" autocomplete="name" class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                            </label>
                            <label class="block text-sm font-medium text-slate-700">
                                Correo electrónico
                                <input ref="emailInput" v-model.trim="email" type="email" required autocomplete="email" :aria-describedby="errorMessage ? 'auth-error' : undefined" class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                            </label>
                            <label class="block text-sm font-medium text-slate-700">
                                Contraseña
                                <input v-model="password" type="password" required minlength="6" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" :aria-describedby="errorMessage ? 'auth-error' : undefined" class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                            </label>
                            <p v-if="errorMessage" id="auth-error" class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
                            <button type="submit" :disabled="busy" class="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-wait disabled:opacity-60">
                                {{ busy ? 'Procesando...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta' }}
                            </button>
                        </form>
                    </section>
                </div>
            </template>

            <div v-else class="space-y-6">
                <section class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    <div class="bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-7 text-white sm:px-8">
                        <div class="flex flex-wrap items-center gap-5">
                            <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold ring-1 ring-white/30" aria-label="Iniciales del perfil">
                                {{ avatarInitials }}
                            </div>
                            <div class="min-w-0 flex-1">
                                <p class="text-sm font-medium text-blue-100">Perfil personal</p>
                                <h2 class="mt-1 truncate text-2xl font-semibold">{{ displayName || 'Tu cuenta Reciper' }}</h2>
                                <p class="mt-1 break-all text-sm text-blue-100">{{ accountState.user.email }}</p>
                            </div>
                            <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium ring-1 ring-white/20">
                                <span class="h-2 w-2 rounded-full bg-green-300" aria-hidden="true"></span>
                                Sesión activa
                            </span>
                        </div>
                    </div>

                    <div class="grid gap-6 p-6 sm:p-8 lg:grid-cols-2">
                        <section class="rounded-2xl border border-slate-200 p-5 sm:p-6">
                            <div class="mb-5">
                                <h3 class="text-lg font-semibold text-slate-900">Datos del perfil</h3>
                                <p class="mt-1 text-sm text-slate-500">Tu nombre se sincroniza con tu cuenta y Firestore.</p>
                            </div>
                            <form class="space-y-5" @submit.prevent="saveProfile">
                                <label class="block text-sm font-medium text-slate-700">
                                    Nombre para mostrar
                                    <input v-model.trim="displayName" required maxlength="80" autocomplete="name" class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                                </label>
                                <button type="submit" :disabled="busy" class="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-wait disabled:opacity-60">
                                    {{ busy ? 'Guardando...' : 'Guardar perfil' }}
                                </button>
                            </form>
                        </section>

                        <section class="rounded-2xl border border-slate-200 p-5 sm:p-6">
                            <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700" aria-hidden="true">
                                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" />
                                </svg>
                            </div>
                            <h3 class="mt-4 text-lg font-semibold text-slate-900">Notificaciones</h3>
                            <p class="mt-1 text-sm leading-6 text-slate-500">Activá las notificaciones en este dispositivo para recibir novedades de Reciper.</p>
                            <p v-if="notificationPermission === 'denied'" class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900" role="status">
                                El permiso está bloqueado en el navegador. Habilitá las notificaciones para este sitio desde la configuración del navegador y volvé a cargar la página.
                            </p>
                            <button type="button" :disabled="busy || notificationPermission === 'denied'" class="mt-5 inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-100 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-60" @click="enableNotifications">
                                {{ notificationPermission === 'denied' ? 'Permiso bloqueado' : 'Activar notificaciones' }}
                            </button>
                        </section>
                    </div>

                    <footer class="flex flex-col gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p class="text-sm text-slate-500">La gestión de recetas permanece disponible sin iniciar sesión.</p>
                        <button type="button" :disabled="busy" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-wait disabled:opacity-60" @click="logout">
                            Cerrar sesión
                        </button>
                    </footer>
                </section>
            </div>

            <p v-if="errorMessage && (!isFirebaseConfigured || !accountState.ready || accountState.user)" class="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
            <p v-if="successMessage" class="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">{{ successMessage }}</p>
        </main>
    </div>
</template>

<script>
import { getAuthErrorMessage } from '../services/authErrors.js';
import { isFirebaseConfigured } from '../services/firebaseConfig.js';

function validateDisplayName(name) {
    const normalizedName = (name || '').trim();
    if (!normalizedName) {
        return 'Ingresá el nombre para mostrar.';
    }
    if (normalizedName.length < 2 || normalizedName.length > 80) {
        return 'El nombre debe tener entre 2 y 80 caracteres.';
    }
    if (!/^[\p{L}\p{N} .,()'-]+$/u.test(normalizedName)) {
        return "El nombre sólo admite letras, números, espacios y los signos . , ' ( ) -";
    }
    return '';
}

export default {
    name: 'Account',
    data() {
        return {
            isFirebaseConfigured,
            mode: 'login',
            email: '',
            password: '',
            displayName: '',
            busy: false,
            notificationPermission: typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
            errorMessage: '',
            successMessage: '',
            firebaseService: null,
            accountState: { ready: !isFirebaseConfigured, user: null }
        };
    },
    async created() {
        if (!isFirebaseConfigured) {
            return;
        }
        try {
            this.firebaseService = await import('../services/firebase.js');
            await this.firebaseService.initializeAuthState();
            this.accountState = this.firebaseService.accountState;
            if (this.accountState.user) {
                await this.loadProfile();
            }
        } catch (error) {
            this.accountState.ready = true;
            this.errorMessage = error.message;
        }
    },
    watch: {
        'accountState.user'(user) {
            if (user) {
                this.displayName = user.displayName || '';
                this.email = user.email || '';
            } else {
                this.displayName = '';
                this.password = '';
            }
        }
    },
    computed: {
        avatarInitials() {
            const name = this.displayName || this.accountState.user?.email || '?';
            return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
        }
    },
    methods: {
        setMode(mode) {
            this.mode = mode;
            this.errorMessage = '';
            this.successMessage = '';
        },
        async loadProfile() {
            const profile = await this.firebaseService.getUserProfile();
            if (profile) {
                this.displayName = profile.displayName || this.accountState.user?.displayName || '';
                return;
            }

            const name = this.accountState.user?.displayName || this.displayName;
            if (name) {
                await this.firebaseService.saveUserProfile(name, true);
                this.displayName = name;
            }
        },
        async submitAuth() {
            this.errorMessage = '';
            this.successMessage = '';
            if (!this.email || !this.password || (this.mode === 'register' && !this.displayName)) {
                this.errorMessage = 'Completá todos los campos requeridos.';
                return;
            }
            if (this.mode === 'register') {
                const nameError = validateDisplayName(this.displayName);
                if (nameError) {
                    this.errorMessage = nameError;
                    return;
                }
            }
            if (this.$refs.emailInput.validity.typeMismatch) {
                this.errorMessage = 'Ingresá un correo electrónico válido.';
                return;
            }
            if (this.mode === 'register' && this.password.length < 6) {
                this.errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
                return;
            }
            const registering = this.mode === 'register';
            this.busy = true;
            let authenticated = false;
            try {
                if (registering) {
                    await this.firebaseService.registerWithEmail(this.email, this.password, this.displayName);
                } else {
                    await this.firebaseService.signInWithEmail(this.email, this.password);
                }
                await this.firebaseService.initializeAuthState();
                this.password = '';
                this.successMessage = 'Sesión iniciada correctamente.';
                authenticated = true;
            } catch (error) {
                console.error('Firebase authentication failed:', error);
                this.errorMessage = getAuthErrorMessage(error);
            } finally {
                this.busy = false;
            }
            if (authenticated) {
                try {
                    if (registering) {
                        await this.firebaseService.saveUserProfile(this.displayName, true);
                    } else {
                        await this.loadProfile();
                    }
                } catch (error) {
                    console.error('Firestore profile sync failed:', error);
                    this.errorMessage = `La sesión está iniciada, pero no se pudo sincronizar el perfil: ${error.message}`;
                }
            }
        },
        async saveProfile() {
            this.errorMessage = '';
            this.successMessage = '';
            const nameError = validateDisplayName(this.displayName);
            if (nameError) {
                this.errorMessage = nameError;
                return;
            }
            this.busy = true;
            try {
                await this.firebaseService.saveUserProfile(this.displayName);
                this.successMessage = 'Perfil actualizado en Firestore.';
            } catch (error) {
                console.error('Firestore profile update failed:', error);
                this.errorMessage = error.message;
            } finally {
                this.busy = false;
            }
        },
        async enableNotifications() {
            this.errorMessage = '';
            this.successMessage = '';
            this.busy = true;
            try {
                await this.firebaseService.enablePushNotifications();
                this.successMessage = 'Notificaciones activadas para este dispositivo.';
            } catch (error) {
                console.error('FCM notification setup failed:', error);
                this.errorMessage = error.message;
            } finally {
                this.notificationPermission = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
                this.busy = false;
            }
        },
        async logout() {
            this.errorMessage = '';
            this.successMessage = '';
            this.busy = true;
            try {
                await this.firebaseService.signOutAccount();
            } catch (error) {
                console.error('Firebase sign-out failed:', error);
                this.errorMessage = error.message;
            } finally {
                this.busy = false;
            }
        }
    }
};
</script>
