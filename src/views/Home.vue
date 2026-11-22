<template>
    <section class="p-4 pt-40 flex items-center">
        <div class="max-w-6xl mx-auto text-center">
            <!-- Contenido principal -->
            <div class="z-10">
                <h1 class="text-5xl md:text-6xl font-light text-gray-800 mb-6 leading-tight">
                    Tu cocina,
                    <span class="text-blue-600 font-medium">organizada</span>
                </h1>
                <p class="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                    Creá y organizá tus recetas favoritas.
                    <br>Tu libro de cocina personal, siempre al alcance de tus manos.
                </p>

                <!-- Botones de llamada a la acción -->
                <div class="flex gap-2 justify-center items-center">
                    <Button to="/recetas/crear">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Crear una Receta
                    </Button>
                    <Button to="/recetas" variant="secondary">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Ver Mis Recetas
                    </Button>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import Button from '../components/Button.vue';

export default {
    name: 'Home',
    components: {
        Button
    }
};
</script>