<template>
    <div class="max-w-4xl mx-auto py-10">

        <!-- Encabezado -->
        <div class="text-center mb-8">
            <h1 class="text-3xl md:text-4xl font-light text-gray-800 mb-4">Sobre nosotros</h1>
            <p class="text-gray-600">
                Alumnos que trabajaron en este proyecto
            </p>
        </div>

        <!-- Desarrolladores -->
        <div class="grid md:grid-cols-2 gap-6 mx-4 mb-8">
            <!-- Matías -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="bg-gradient-to-br from-blue-500 to-blue-600 h-24"></div>
                <div class="relative px-6 pb-6">
                    <div class="flex justify-center -mt-12 mb-4">
                        <div class="w-24 h-24 bg-white rounded-full border-4 border-white shadow-xs flex items-center justify-center">
                            <div class="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                                MQ
                            </div>
                        </div>
                    </div>
                    <div class="text-center space-y-2">
                        <h3 class="font-bold text-xl text-gray-800">Matías Quinteros</h3>
                        <p class="text-blue-600 font-medium">Diseñador Web</p>
                        <div class="flex items-center justify-center gap-2 text-gray-600">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"/>
                            </svg>
                            <span class="text-sm">matias.quinteros@davinci.edu.ar</span>
                        </div>
                        <div class="pt-2">
                            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Frontend Developer
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tomás -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="bg-gradient-to-br from-green-500 to-green-600 h-24"></div>
                <div class="relative px-6 pb-6">
                    <div class="flex justify-center -mt-12 mb-4">
                        <div class="w-24 h-24 bg-white rounded-full border-4 border-white shadow-xs flex items-center justify-center">
                            <div class="w-20 h-20 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                                TA
                            </div>
                        </div>
                    </div>
                    <div class="text-center space-y-2">
                        <h3 class="font-bold text-xl text-gray-800">Tomás Averbuj</h3>
                        <p class="text-green-600 font-medium">Diseñador Web</p>
                        <div class="flex items-center justify-center gap-2 text-gray-600">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"/>
                            </svg>
                            <span class="text-sm">tomas.averbuj@davinci.edu.ar</span>
                        </div>
                        <div class="pt-2">
                            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Backend Developer
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Información -->
        <div class="grid md:grid-cols-2 gap-6 mb-8 px-4">

            <!-- Información del proyecto -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 class="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-3">
                    <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Información del proyecto
                </h2>

                <div class="space-y-4">
                    <Input value="Reciper" disabled>
                        Título
                    </Input>
                    <Input value="App para administrar recetas offline + db sync" disabled>
                        Descripción
                    </Input>
                    <Input value="Vite, VueJS, Tailwind, PHP, MySQL" disabled>
                        Stack
                    </Input>
                </div>
            </div>

            <!-- Información de la entrega -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 class="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-3">
                    <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Información de la entrega
                </h2>

                <div class="space-y-4">
                    <Input value="Aplicaciones para Dispositivos Móviles" disabled>
                        Materia
                    </Input>
                    <Input value="DWN2AV" disabled>
                        Comisión
                    </Input>
                    <Input value="Final" disabled>
                        Carácter de entrega
                    </Input>
                    <div class="relative">
                        <Input value="DW3-W0D31-final.pdf" disabled>
                            Consigna
                        </Input>
                        <div class="absolute right-3 top-2/3 transform -translate-y-1/2 flex gap-2">
                            <a href="https://drive.google.com/file/d/1RCzOyxWEQiW0P08Nt1s1qsKMd7JYcLiW/view" target="_blank" title="Ver en Google Drive" class="text-green-600 hover:text-green-800 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                </svg>
                            </a>
                            <a href="/DW3-W0D31-final.pdf" download="DW3-W0D31-final.pdf" title="Descargar consigna" class="text-blue-600 hover:text-blue-800 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Aviso de desarrollo -->
        <div class="mx-4 bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-2xl p-6 mb-8">
            <div class="flex items-center gap-3">
                <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                    <h3 class="font-semibold text-yellow-800">Vista en construcción</h3>
                    <p class="text-yellow-700 text-sm">
                        Esta sección está en desarrollo.
                    </p>
                </div>
            </div>
        </div>

        <!-- Estadísticas -->
        <div class="mx-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 class="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-3">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Estadísticas de Cocina
            </h2>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="text-center p-4 bg-gray-50 rounded-xl">
                    <div class="text-3xl font-bold text-gray-400 mb-2">--</div>
                    <div class="text-sm text-gray-500">Recetas Creadas</div>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-xl">
                    <div class="text-3xl font-bold text-gray-400 mb-2">--</div>
                    <div class="text-sm text-gray-500">Tiempo Total</div>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-xl">
                    <div class="text-3xl font-bold text-gray-400 mb-2">--</div>
                    <div class="text-sm text-gray-500">Favoritos</div>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-xl">
                    <div class="text-3xl font-bold text-gray-400 mb-2">--</div>
                    <div class="text-sm text-gray-500">Nivel</div>
                </div>
            </div>
        </div>

        <!-- Botones de acción (deshabilitados) -->
        <div class="text-center">
            <div class="inline-flex gap-4">
                <button disabled class="px-6 py-3 bg-gray-200 text-gray-500 rounded-xl cursor-not-allowed">
                    Guardar Cambios
                </button>
                <button disabled class="px-6 py-3 border border-gray-200 text-gray-500 rounded-xl cursor-not-allowed">
                    Exportar Datos
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import Input from '../components/Input.vue'

export default {
    name: 'About',
    components: {
        Input
    }
}
</script>
