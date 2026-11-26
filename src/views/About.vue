<template>
    <div class="max-w-4xl mx-auto py-10">

        <!-- Encabezado -->
        <div class="text-center mb-8">
            <h1 class="text-3xl md:text-4xl font-light text-gray-800 mb-4">Sobre nosotros</h1>
            <p class="text-gray-600">
                Equipo y datos de la entrega final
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
                    <Input value="AWP offline para gestionar recetas" disabled>
                        Descripción
                    </Input>
                    <Input value="Vite, Vue 3, Tailwind, PHP, MySQL y Firebase" disabled>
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
                    <Input value="Aplicaciones Web Progresivas" disabled>
                        Materia
                    </Input>
                    <Input value="Diseño y Desarrollo Web" disabled>
                        Carrera
                    </Input>
                    <Input value="DWM3BV" disabled>
                        Comisión
                    </Input>
                    <Input value="Final" disabled>
                        Carácter de entrega
                    </Input>
                    <div class="relative">
                        <Input value="dwm3bv-final-consigna.docx" disabled>
                            Consigna
                        </Input>

                        <div class="absolute top-2/3 -translate-y-1/2 right-3 flex gap-1">
                            <a href="https://docs.google.com/document/d/1s4PROf0V0C6nusfUNCa3KTPb2Ix3n-xHMQ8uqDqRklk/edit?usp=sharing" target="_blank" title="Ver en Google Drive" class="text-green-600 hover:text-green-800 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                </svg>
                            </a>
                            <a 
                                :href="assignmentUrl"
                                download="dwm3bv-final-consigna.docx"
                                title="Descargar consigna"
                                class="text-blue-600 hover:text-blue-800 transition-colors"
                            >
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

    </div>
</template>

<script>
import assignmentUrl from '../../dwm3bv-final-consigna.docx?url'
import Input from '../components/Input.vue'

export default {
    name: 'About',
    components: {
        Input
    },
    data() {
        return {
            assignmentUrl
        }
    }
}
</script>
