export const RECIPE_LIMITS = {
    titleMin: 3,
    titleMax: 100,
    descriptionMax: 1000,
    ingredientMax: 200,
    stepMax: 1000
};

export const FIELD_LABELS = {
    title: 'Título',
    description: 'Descripción',
    ingredients: 'Ingredientes',
    steps: 'Pasos',
    image: 'Imagen',
    action: 'Acción'
};

/**
 * Valida una receta antes de guardarla.
 * Las reglas de longitud y obligatoriedad se espejan en server/api/process-queue.php,
 * donde además se aplican las reglas de caracteres.
 * @param {Object} recipe
 * @returns {Object} Mensajes de error por campo; vacío si la receta es válida
 */
export function validateRecipe(recipe) {
    const errors = {};
    const title = (recipe.title || '').trim();
    const description = (recipe.description || '').trim();
    const ingredients = (recipe.ingredients || []).map(item => item.trim()).filter(Boolean);
    const steps = (recipe.steps || []).map(item => item.trim()).filter(Boolean);
    const titlePattern = /^[\p{L}\p{N} .,()'-]+$/u;

    if (!title) {
        errors.title = 'El título es obligatorio.';
    } else if (title.length < RECIPE_LIMITS.titleMin || title.length > RECIPE_LIMITS.titleMax) {
        errors.title = `El título debe tener entre ${RECIPE_LIMITS.titleMin} y ${RECIPE_LIMITS.titleMax} caracteres.`;
    } else if (!titlePattern.test(title)) {
        errors.title = "El título sólo admite letras, números, espacios y los signos . , ' ( ) -";
    }

    if (!description) {
        errors.description = 'La descripción es obligatoria.';
    } else if (description.length > RECIPE_LIMITS.descriptionMax) {
        errors.description = `La descripción no puede superar los ${RECIPE_LIMITS.descriptionMax} caracteres.`;
    }

    if (ingredients.length === 0) {
        errors.ingredients = 'Debes agregar al menos un ingrediente.';
    } else if (ingredients.some(item => item.length > RECIPE_LIMITS.ingredientMax)) {
        errors.ingredients = `Cada ingrediente puede tener hasta ${RECIPE_LIMITS.ingredientMax} caracteres.`;
    }

    if (steps.length === 0) {
        errors.steps = 'Debes agregar al menos un paso.';
    } else if (steps.some(item => item.length > RECIPE_LIMITS.stepMax)) {
        errors.steps = `Cada paso puede tener hasta ${RECIPE_LIMITS.stepMax} caracteres.`;
    }

    return errors;
}
