import { createRouter, createWebHistory } from 'vue-router'
import Home         from '../views/Home.vue'
import About        from '../views/About.vue'
import Recipes      from '../views/Recipes.vue'
import RecipeDetail from '../views/RecipeDetail.vue'
import RecipeCreate from '../views/RecipeCreate.vue'
import RecipeEdit   from '../views/RecipeEdit.vue'
import Account      from '../views/Account.vue'

const routes = [
    { path: '/',                    name: 'Home',         component: Home },
    { path: '/nosotros',            name: 'About',        component: About },
    { path: '/recetas',             name: 'Recipes',      component: Recipes },
    { path: '/recetas/:id',         name: 'RecipeDetail', component: RecipeDetail },
    { path: '/recetas/crear',       name: 'RecipeCreate', component: RecipeCreate },
    { path: '/recetas/editar/:id',  name: 'RecipeEdit',   component: RecipeEdit },
    { path: '/cuenta',              name: 'Account',      component: Account },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router