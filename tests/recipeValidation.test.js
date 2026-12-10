import { describe, expect, it } from 'vitest';
import { validateRecipe, RECIPE_LIMITS } from '../src/services/recipeValidation.js';

const validRecipe = {
    title: 'Tarta de manzana',
    description: 'Una receta sencilla.',
    ingredients: ['2 manzanas'],
    steps: ['Cortar las manzanas.']
};

describe('validateRecipe', () => {
    it('acepta los datos requeridos válidos', () => {
        expect(validateRecipe(validRecipe)).toEqual({});
    });

    it('informa los campos obligatorios que faltan', () => {
        expect(validateRecipe({
            title: '',
            description: '',
            ingredients: [' ', ''],
            steps: []
        })).toEqual({
            title: 'El título es obligatorio.',
            description: 'La descripción es obligatoria.',
            ingredients: 'Debes agregar al menos un ingrediente.',
            steps: 'Debes agregar al menos un paso.'
        });
    });

    it('rechaza valores que superan los límites por campo', () => {
        const errors = validateRecipe({
            ...validRecipe,
            title: 'T'.repeat(RECIPE_LIMITS.titleMax + 1),
            description: 'D'.repeat(RECIPE_LIMITS.descriptionMax + 1),
            ingredients: ['I'.repeat(RECIPE_LIMITS.ingredientMax + 1)],
            steps: ['P'.repeat(RECIPE_LIMITS.stepMax + 1)]
        });

        expect(Object.keys(errors)).toEqual(['title', 'description', 'ingredients', 'steps']);
    });

    it('rechaza caracteres inválidos con la misma regla que el servidor', () => {
        expect(validateRecipe({ ...validRecipe, title: 'Tarta @ especial' })).toEqual({
            title: "El título sólo admite letras, números, espacios y los signos . , ' ( ) -"
        });
    });
});
