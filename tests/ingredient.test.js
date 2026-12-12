const test = require('node:test');
const assert = require('node:assert/strict');

const {
    normalizeIngredient,
    normalizeUnit,
    parseIngredient,
    aggregateIngredients
} = require('../src/utils/ingredient');

// Test 1
test('normalizes ingredient capitalization', () => {
    assert.equal(
        normalizeIngredient('CHICKEN'),
        'chicken'
    );
});

// Test 2
test('removes unnecessary whitespace', () => {
    assert.equal(
        normalizeIngredient('  Red   Onion  '),
        'red onion'
    );
});

// Test 3
test('handles invalid ingredient input', () => {
    assert.equal(
        normalizeIngredient(null),
        ''
    );
});

// Test 4
test('normalizes measurement units', () => {
    assert.equal(normalizeUnit('grams'), 'g');
    assert.equal(normalizeUnit('Kilograms'), 'kg');
    assert.equal(normalizeUnit('CUPS'), 'cup');
});

// Test 5
test('parses plain ingredient strings', () => {
    assert.deepEqual(
        parseIngredient('Chicken'),
        {
            ingredient: 'chicken',
            quantity: null,
            unit: null
        }
    );
});

// Test 6
test('combines duplicate ingredient names', () => {
    const result = aggregateIngredients([
        'Chicken',
        'Rice',
        'CHICKEN',
        '  rice  ',
        'Onion'
    ]);

    assert.equal(result.length, 3);
});

// Test 7
test('adds known ingredient quantities', () => {
    const result = aggregateIngredients([
        {
            name: 'Chicken',
            quantity: 200,
            unit: 'grams'
        },
        {
            name: 'chicken',
            quantity: 300,
            unit: 'g'
        }
    ]);

    assert.deepEqual(result, [
        {
            ingredient: 'chicken',
            quantity: 500,
            unit: 'g'
        }
    ]);
});

// Test 8
test('keeps different measurement units separate', () => {
    const result = aggregateIngredients([
        {
            name: 'Flour',
            quantity: 200,
            unit: 'g'
        },
        {
            name: 'Flour',
            quantity: 2,
            unit: 'cups'
        }
    ]);

    assert.equal(result.length, 2);
});

// Test 9
test('preserves unknown ingredient quantities', () => {
    const result = aggregateIngredients([
        'Onion',
        'ONION'
    ]);

    assert.equal(result.length, 1);
    assert.equal(result[0].quantity, null);
});

// Test 10
test('does not invent incomplete totals', () => {
    const result = aggregateIngredients([
        {
            name: 'Chicken',
            quantity: 200,
            unit: 'g'
        },
        {
            name: 'Chicken',
            quantity: null,
            unit: 'g'
        }
    ]);

    assert.equal(result[0].quantity, null);
});

// Test 11
test('handles an empty ingredient list', () => {
    assert.deepEqual(
        aggregateIngredients([]),
        []
    );
});

// Test 12
test('ignores empty and invalid ingredients', () => {
    const result = aggregateIngredients([
        '',
        null,
        undefined,
        '   ',
        'Rice'
    ]);

    assert.equal(result.length, 1);
    assert.equal(result[0].ingredient, 'rice');
});

// Test 13
test('rejects non-array ingredient collections', () => {
    assert.throws(
        () => aggregateIngredients(null),
        TypeError
    );
});