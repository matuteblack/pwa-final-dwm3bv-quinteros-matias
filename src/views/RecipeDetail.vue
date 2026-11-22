<template>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 py-8 px-4">
        <div class="max-w-4xl mx-auto">
            
            <!-- Estado de carga -->
            <div v-if="isLoading" class="text-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p class="mt-4 text-gray-600">Cargando receta...</p>
            </div>

            <!-- Receta no encontrada -->
            <div v-else-if="!recipe" class="text-center py-12">
                <svg class="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <h2 class="text-2xl font-semibold text-gray-800 mb-2">Receta no encontrada</h2>
                <p class="text-gray-600 mb-6">La receta que buscas no existe o ha sido eliminada.</p>
                <Button :to="'/recetas'" variant="secondary">Volver a Recetas</Button>
            </div>

            <!-- Contenido de la receta -->
            <div v-else class="space-y-8">
                <!-- Encabezado con botón para volver y acciones -->
                <div class="flex items-center justify-between">
                    <Button :to="'/recetas'" variant="text">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                        </svg>
                        Volver a Recetas
                    </Button>
                    
                    <div class="flex gap-2">
                        <Button :to="`/recetas/editar/${recipe.id}`" variant="secondary">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                            Editar
                        </Button>
                        <Button @click="deleteRecipe" variant="danger">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                            Eliminar
                        </Button>
                    </div>
                </div>

                <!-- Tarjeta de contenido principal -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    
                    <!-- Imagen de la receta -->
                    <div v-if="recipe.imgBase64 || recipe.imgUrl" class="w-full h-80 bg-gray-200 overflow-hidden">
                        <img 
                            :src="recipe.imgBase64 || recipe.imgUrl" 
                            :alt="recipe.title"
                            class="w-full h-full object-cover"
                        />
                    </div>
                    
                    <!-- Encabezado de la receta -->
                    <div class="p-8 pb-6">
                        <h1 class="text-4xl font-light text-gray-800 mb-4">{{ recipe.title }}</h1>
                        <p class="text-lg text-gray-600 leading-relaxed">{{ recipe.description }}</p>
                    </div>

                    <!-- Cuadrícula de contenido de la receta -->
                    <div class="px-8 pb-8 grid md:grid-cols-2 gap-8">
                        
                        <!-- Sección de ingredientes -->
                        <div class="space-y-4">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="w-2 h-8 bg-green-500 rounded-full"></div>
                                <h2 class="text-2xl font-semibold text-gray-800">Ingredientes</h2>
                                <span class="text-sm text-gray-500 bg-green-50 px-3 py-1 rounded-full">
                                    {{ recipe.ingredients?.length || 0 }}
                                </span>
                            </div>
                            
                            <div v-if="recipe.ingredients && recipe.ingredients.length > 0" class="space-y-3">
                                <div 
                                    v-for="(ingredient, index) in recipe.ingredients" 
                                    :key="'ingredient-' + index"
                                    class="flex items-start gap-4 p-4 bg-green-50/50 rounded-xl border border-green-100"
                                >
                                    <div class="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                        {{ index + 1 }}
                                    </div>
                                    <p class="text-gray-700 leading-relaxed">{{ ingredient }}</p>
                                </div>
                            </div>
                            
                            <div v-else class="text-center py-8 text-gray-500">
                                <svg class="mx-auto h-12 w-12 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                                </svg>
                                No hay ingredientes registrados
                            </div>
                        </div>

                        <!-- Sección de pasos -->
                        <div class="space-y-4">
                            <div class="flex items-center gap-3 mb-6">
                                <div class="w-2 h-8 bg-blue-500 rounded-full"></div>
                                <h2 class="text-2xl font-semibold text-gray-800">Preparación</h2>
                                <span class="text-sm text-gray-500 bg-blue-50 px-3 py-1 rounded-full">
                                    {{ recipe.steps?.length || 0 }} pasos
                                </span>
                            </div>
                            
                            <div v-if="recipe.steps && recipe.steps.length > 0" class="space-y-4">
                                <div 
                                    v-for="(step, index) in recipe.steps" 
                                    :key="'step-' + index"
                                    class="flex items-start gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100"
                                >
                                    <div class="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                        {{ index + 1 }}
                                    </div>
                                    <p class="text-gray-700 leading-relaxed">{{ step }}</p>
                                </div>
                            </div>
                            
                            <div v-else class="text-center py-8 text-gray-500">
                                <svg class="mx-auto h-12 w-12 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                No hay pasos de preparación registrados
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Acciones adicionales -->
                <div class="flex justify-center gap-4 pt-6">
                    <Button :to="`/recetas/editar/${recipe.id}`">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                        Editar Receta
                    </Button>
                    <Button :to="'/recetas'" variant="secondary">Volver a la Lista</Button>
                </div>
            </div>
        </div>

        <ConfirmModal
            :open="showDeleteConfirm"
            title="Eliminar receta"
            message="¿Estás seguro de que quieres eliminar esta receta? Esta acción no se puede deshacer."
            confirm-text="Eliminar"
            @confirm="confirmDelete"
            @cancel="showDeleteConfirm = false"
        />
        <ConfirmModal
            :open="showDeleteError"
            title="No se pudo eliminar"
            message="Hubo un error al eliminar la receta. Por favor intenta de nuevo."
            cancel-text=""
            variant="primary"
            @confirm="showDeleteError = false"
            @cancel="showDeleteError = false"
        />
    </div>
</template>

<script>
import Button from '../components/Button.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import { getRecipeById, deleteRecipe } from '../services/recipes';

export default {
    name: 'RecipeDetail',
    components: {
        Button, ConfirmModal
    },
    data() {
        return { 
            recipe: null,
            isLoading: true,
            showDeleteConfirm: false,
            showDeleteError: false
        }
    },
    async created() {
        await this.loadRecipe();
    },
    methods: {
        async loadRecipe() {
            try {
                const id = this.$route.params.id;
                this.recipe = await getRecipeById(id);
            } catch (error) {
                console.error('Error loading recipe:', error);
                this.recipe = null;
            } finally {
                this.isLoading = false;
            }
        },
        deleteRecipe() {
            this.showDeleteConfirm = true;
        },
        async confirmDelete() {
            this.showDeleteConfirm = false;
            try {
                await deleteRecipe(this.recipe.id);
                this.$router.push('/recetas');
            } catch (error) {
                console.error('Error deleting recipe:', error);
                this.showDeleteError = true;
            }
        }
    }
}
</script>