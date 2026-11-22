<template>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 py-8 px-4">
        <div class="max-w-2xl mx-auto">
            <!-- Encabezado -->
            <div class="text-center mb-8">
                <h1 class="text-3xl font-semibold text-gray-800 mb-2">Editar Receta</h1>
            </div>

            <!-- Tarjeta de formulario -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <form @submit.prevent="updateRecipe" novalidate class="p-8 space-y-8">

                    <!-- Campo de título -->
                    <div class="flex flex-col gap-2">
                        <label for="title" class="text-sm font-medium text-gray-700">Título</label>
                        <input v-model="recipe.title" id="title" type="text" required placeholder="Nombre de tu receta"
                            class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400" />
                                                    <p v-if="errors.title" class="text-sm text-red-600" role="alert">{{ errors.title }}</p>
                                                </div>

                                                <!-- Campo de descripción -->
                    <div class="flex flex-col gap-2">
                        <label for="description" class="text-sm font-medium text-gray-700">Descripción</label>
                        <textarea v-model="recipe.description" id="description" required rows="4"
                            placeholder="Describe tu receta de forma breve y atractiva"
                            class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400 resize-none"></textarea>
                                                    <p v-if="errors.description" class="text-sm text-red-600" role="alert">{{ errors.description }}</p>
                                                </div>

                    <!-- Carga de imagen -->
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-medium text-gray-700">Imagen</label>

                        <div class="relative">
                            <input id="image" type="file" @change="handleImageUpload" accept="image/*"
                                class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                            <div
                                class="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-300 hover:bg-blue-50/30 transition-all duration-200">
                                <div v-if="!hasImage" class="space-y-2">
                                    <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none"
                                        viewBox="0 0 48 48">
                                        <path
                                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                    <p class="text-sm text-gray-600">Haz clic para subir una imagen</p>
                                    <p class="text-xs text-gray-400">PNG, JPG hasta 10MB</p>
                                </div>
                                <div v-else class="relative">
                                    <img :src="currentImageSrc" alt="Preview"
                                        class="max-h-48 mx-auto rounded-lg shadow-sm" />
                                    <button type="button" @click="removeImage"
                                        class="absolute top-2 z-20 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors cursor-pointer">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M6 18L18 6M6 6l12 12"></path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Sección de ingredientes -->
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <label class="text-sm font-medium text-gray-700">Ingredientes</label>
                            <span class="text-xs text-gray-500">{{ recipe.ingredients.length }} ingrediente{{ recipe.ingredients.length !== 1 ? 's' : '' }}</span>
                        </div>
                        
                        <div class="space-y-3">
                            <div v-for="(ingredient, index) in recipe.ingredients" :key="'ingredient-' + index" class="flex gap-3 items-start">
                                <div class="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium mt-1">
                                    {{ index + 1 }}
                                </div>
                                <div class="flex-1 relative">
                                    <input 
                                        v-model="recipe.ingredients[index]" 
                                        type="text" 
                                        :placeholder="`Ingrediente ${index + 1}`"
                                        @keydown.enter="handleIngredientEnter(index, $event)"
                                        class="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400" 
                                        required 
                                    />
                                    <button 
                                        v-if="recipe.ingredients.length > 1"
                                        type="button" 
                                        @click="deleteIngredient(index)" 
                                        class="absolute z-10 right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                    >
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                                            </path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <button 
                            type="button" 
                            @click="addIngredient"
                            class="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-green-300 hover:text-green-600 hover:bg-green-50/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                            </svg>
                            Agregar ingrediente
                        </button>
                        <p v-if="errors.ingredients" class="text-sm text-red-600" role="alert">{{ errors.ingredients }}</p>
                    </div>

                    <!-- Sección de pasos -->
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <label class="text-sm font-medium text-gray-700">Pasos de preparación</label>
                            <span class="text-xs text-gray-500">{{ recipe.steps.length }} paso{{ recipe.steps.length !==
                                1 ? 's' : '' }}</span>
                        </div>

                        <div class="space-y-3">
                            <div v-for="(paso, index) in recipe.steps" :key="'step-' + index" class="flex gap-3 items-start">
                                <div
                                    class="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mt-1">
                                    {{ index + 1 }}
                                </div>
                                <div class="flex-1 relative">
                                    <input v-model="recipe.steps[index]" type="text" :placeholder="`Paso ${index + 1}`"
                                        @keydown.enter="handleStepEnter(index, $event)"
                                        class="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400"
                                        required />
                                    <button v-if="recipe.steps.length > 1" type="button" @click="deleteStep(index)"
                                        class="absolute z-10 right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                                            </path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button type="button" @click="addStep"
                            class="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                            </svg>
                            Agregar paso
                        </button>
                        <p v-if="errors.steps" class="text-sm text-red-600" role="alert">{{ errors.steps }}</p>
                    </div>

                    <!-- Botones de acción -->
                    <div class="flex gap-2 pt-6 justify-end">
                        <Button title="Actualizar receta" @click="updateRecipe">
                            Actualizar Receta
                        </Button>
                        <Button title="Cancelar y volver" variant="secondary" :to="'/recetas'">
                            Cancelar
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script>
import Button from '../components/Button.vue';
import { getRecipeById, updateRecipe } from '../services/recipes';
import { validateRecipe } from '../services/recipeValidation';

export default {
    name: 'RecipeEdit',
    components: {
        Button
    },
    data() {
        return {
            recipe: {
                id: null,
                title: '',
                description: '',
                ingredients: [''],
                steps: [''],
                imgBase64: null,
                imgUrl: null,
            },
            isLoading: true,
            errors: {}
        }
    },
    computed: {
        hasImage() {
            return this.recipe.imgBase64 || this.recipe.imgUrl;
        },
        currentImageSrc() {
            return this.recipe.imgBase64 || this.recipe.imgUrl || '';
        }
    },
    async created() {
        await this.loadRecipe();
    },
    methods: {
        async loadRecipe() {
            try {
                const recipeId = this.$route.params.id;
                const recipe = await getRecipeById(recipeId);
                
                if (recipe) {
                    this.recipe = {
                        ...recipe,
                        ingredients: recipe.ingredients && recipe.ingredients.length > 0 ? recipe.ingredients : [''],
                        steps: recipe.steps && recipe.steps.length > 0 ? recipe.steps : ['']
                    };
                } else {
                    // Receta no encontrada, redirigir a la lista de recetas
                    this.$router.push('/recetas');
                }
            } catch (error) {
                console.error('Error loading recipe:', error);
                this.$router.push('/recetas');
            } finally {
                this.isLoading = false;
            }
        },
        addIngredient() {
            this.recipe.ingredients.push('')
        },
        deleteIngredient(index) {
            this.recipe.ingredients.splice(index, 1)
        },
        handleIngredientEnter(index, event) {
            event.preventDefault();
            
            // Agregar un ingrediente nuevo sólo si el actual no está vacío
            if (index === this.recipe.ingredients.length - 1 && this.recipe.ingredients[index].trim() !== '') {
                this.addIngredient();
            }
            
            // Enfocar el siguiente ingrediente sólo si existe y el actual no está vacío
            if (this.recipe.ingredients[index].trim() !== '') {
                this.$nextTick(() => {
                    const nextIndex = index + 1;
                    const nextInput = document.querySelector(`input[placeholder="Ingrediente ${nextIndex + 1}"]`);
                    if (nextInput) {
                        nextInput.focus();
                    }
                });
            }
        },
        addStep() {
            this.recipe.steps.push('')
        },
        deleteStep(index) {
            this.recipe.steps.splice(index, 1)
        },
        handleStepEnter(index, event) {
            event.preventDefault();
            
            // Agregar un paso nuevo sólo si el actual no está vacío
            if (index === this.recipe.steps.length - 1 && this.recipe.steps[index].trim() !== '') {
                this.addStep();
            }
            
            // Enfocar el siguiente paso sólo si existe y el actual no está vacío
            if (this.recipe.steps[index].trim() !== '') {
                this.$nextTick(() => {
                    const nextIndex = index + 1;
                    const nextInput = document.querySelector(`input[placeholder="Paso ${nextIndex + 1}"]`);
                    if (nextInput) {
                        nextInput.focus();
                    }
                });
            }
        },
        removeImage() {
            this.recipe.imgBase64 = null;
            this.recipe.imgUrl = null;
            // Restablecer el campo de archivo
            const fileInput = document.getElementById('image');
            if (fileInput) {
                fileInput.value = '';
            }
        },
        handleImageUpload(event) {
            const file = event.target.files[0];
            const reader = new FileReader();

            reader.onload = () => {
                this.recipe.imgBase64 = reader.result;
            }

            if (file) {
                reader.readAsDataURL(file);
            }
        },
        updateRecipe() {
            this.errors = validateRecipe(this.recipe);
            if (Object.keys(this.errors).length > 0) {
                return;
            }

            // Filtrar ingredientes y pasos vacíos antes de guardar
            const cleanedRecipe = {
                ...this.recipe,
                title: this.recipe.title.trim(),
                description: this.recipe.description.trim(),
                ingredients: this.recipe.ingredients.map(ingredient => ingredient.trim()).filter(Boolean),
                steps: this.recipe.steps.map(step => step.trim()).filter(Boolean)
            };

            updateRecipe(cleanedRecipe);
            this.$router.push('/recetas');
        }
    }
}
</script>