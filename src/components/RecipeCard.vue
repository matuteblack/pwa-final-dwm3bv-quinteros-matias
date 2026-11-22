<template>
    <div class="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 relative" ref="dropdown">

        <!-- Menú de acciones -->
        <div class="absolute top-3 right-3 z-20">
            <button
                @click="toggleMenu"
                class="w-8 h-8 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100 cursor-pointer"
            >
                <svg class="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="black">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01" />
                </svg>
            </button>

            <!-- Menú desplegable -->
            <div v-if="menuOpen" class="absolute top-10 right-0 bg-white rounded-xl shadow-lg border border-gray-100 py-2 min-w-[140px] z-30">
                <button 
                    @click="editRecipe"
                    class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center gap-3 cursor-pointer"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Editar
                </button>
                <button 
                    @click="deleteRecipe"
                    class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-3 cursor-pointer"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Eliminar
                </button>
            </div>
        </div>

        <!-- Imagen de la receta -->
        <div class="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden relative">
            <img 
                :src="recipe.imgBase64 || recipe.imgUrl || '/img/default.jpg'" 
                :alt="recipe.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            <!-- Sombra de imagen -->
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"></div>
            
            <!-- Superposición de estadísticas de la receta -->
            <div class="absolute bottom-3 left-3 flex gap-2">
                <div v-if="recipe.ingredients && recipe.ingredients.length > 0" class="bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 text-xs font-medium text-gray-700 flex items-center gap-1">
                    <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                    {{ recipe.ingredients.length }}
                </div>
                <div v-if="recipe.steps && recipe.steps.length > 0" class="bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 text-xs font-medium text-gray-700 flex items-center gap-1">
                    <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
                    {{ recipe.steps.length }}
                </div>
            </div>
        </div>

        <!-- Contenido de la tarjeta -->
        <div class="p-5 flex flex-col justify-between gap-4">
            <!-- Título -->
            <h3 class="font-semibold text-gray-900 text-lg leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                {{ recipe.title }}
            </h3>

            <!-- Descripción -->
            <p class="text-gray-700 text-sm leading-relaxed line-clamp-2">
                {{ recipe.description || 'Sin descripción disponible' }}
            </p>

            <!-- Vista previa de ingredientes -->
            <div v-if="recipe.ingredients && recipe.ingredients.length > 0" class="space-y-2">
                <div class="flex items-center gap-2">
                    <div class="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    <span class="text-xs font-medium text-gray-600 uppercase tracking-wide">Ingredientes</span>
                </div>
                <div class="flex flex-wrap gap-1">
                    <span 
                        v-for="(ingredient, index) in recipe.ingredients.slice(0, 3)" 
                        :key="index"
                        class="inline-block bg-green-50 text-green-800 text-xs px-2 py-1 rounded-md font-medium"
                    >
                        {{ ingredient.length > 15 ? ingredient.slice(0, 15) + '...' : ingredient }}
                    </span>
                    <span v-if="recipe.ingredients.length > 3" class="text-xs text-gray-500 px-2 py-1 font-medium">
                        +{{ recipe.ingredients.length - 3 }} más
                    </span>
                </div>
            </div>

            <!-- Botón de acción -->
            <div>
                <Button :to="`/recetas/${recipe.id}`">
                    Ver Receta
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                </Button>
            </div>
        </div>
    </div>
</template>

<script>
import Button from './Button.vue';

export default {
    name: 'RecipeCard',
    components: {
        Button
    },
    props: {
        recipe: Object
    },
    data() {
        return {
            menuOpen: false
        }
    },
    methods: {
        toggleMenu() {
            this.menuOpen = !this.menuOpen;

            if (this.menuOpen) {
                this.outsideClickHandler = (e) => this.handleOutsideClick(e);
                document.addEventListener('click', this.outsideClickHandler);
            } else {
                document.removeEventListener('click', this.outsideClickHandler);
            }
        },
        handleOutsideClick(event) {
            const dropdown = this.$refs.dropdown;
            if (!dropdown.contains(event.target)) {
                this.menuOpen = false;
                document.removeEventListener('click', this.outsideClickHandler);
            }
        },
        editRecipe() {
            this.menuOpen = false;
            this.$router.push(`/recetas/editar/${this.recipe.id}`);
        },
        deleteRecipe() {
            this.menuOpen = false;
            this.$emit('delete', this.recipe.id);
        }
    },
    beforeUnmount() {
        if (this.outsideClickHandler) {
            document.removeEventListener('click', this.outsideClickHandler);
        }
    }
}
</script>