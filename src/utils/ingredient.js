// Normalize ingredient names
const normalizeIngredient = (ingredient) => {
    if (typeof ingredient !== 'string') {
        return '';
    }

    return ingredient
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
};

// Normalize measurement units
const normalizeUnit = (unit) => {
    if (typeof unit !== 'string') {
        return null;
    }

    const normalized = unit
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    const aliases = {
        grams: 'g',
        gram: 'g',
        kilograms: 'kg',
        kilogram: 'kg',
        milliliters: 'ml',
        milliliter: 'ml',
        litres: 'l',
        litre: 'l',
        liters: 'l',
        liter: 'l',
        cups: 'cup',
        tablespoons: 'tbsp',
        tablespoon: 'tbsp',
        teaspoons: 'tsp',
        teaspoon: 'tsp'
    };

    return aliases[normalized] || normalized || null;
};

// Convert an ingredient into a consistent format
const parseIngredient = (input) => {
    if (typeof input === 'string') {
        return {
            ingredient: normalizeIngredient(input),
            quantity: null,
            unit: null
        };
    }

    if (!input || typeof input !== 'object') {
        return null;
    }

    const ingredient = normalizeIngredient(
        input.ingredient || input.name
    );

    if (!ingredient) {
        return null;
    }

    const rawQuantity = input.quantity;

    const numericQuantity =
        typeof rawQuantity === 'number' ||
        (
            typeof rawQuantity === 'string' &&
            rawQuantity.trim() !== ''
        )
            ? Number(rawQuantity)
            : NaN;

    const quantity =
        Number.isFinite(numericQuantity) &&
        numericQuantity > 0
            ? numericQuantity
            : null;

    return {
        ingredient,
        quantity,
        unit: normalizeUnit(input.unit)
    };
};

// Combine ingredients from multiple recipes
const aggregateIngredients = (ingredients = []) => {
    if (!Array.isArray(ingredients)) {
        throw new TypeError(
            'Ingredients must be an array'
        );
    }

    const ingredientMap = new Map();

    for (const input of ingredients) {
        const item = parseIngredient(input);

        if (!item || !item.ingredient) {
            continue;
        }

        const key = JSON.stringify([
            item.ingredient,
            item.unit || ''
        ]);

        if (!ingredientMap.has(key)) {
            ingredientMap.set(key, { ...item });
            continue;
        }

        const existing = ingredientMap.get(key);

        if (
            existing.quantity === null ||
            item.quantity === null
        ) {
            existing.quantity = null;
        } else {
            existing.quantity += item.quantity;
        }
    }

    return Array.from(ingredientMap.values())
        .map((item) => ({
            ...item,
            quantity: item.quantity === null
                ? null
                : Number(item.quantity.toFixed(3))
        }))
        .sort((a, b) =>
            a.ingredient.localeCompare(b.ingredient)
        );
};

module.exports = {
    normalizeIngredient,
    normalizeUnit,
    parseIngredient,
    aggregateIngredients
};