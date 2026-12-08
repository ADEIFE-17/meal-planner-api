CREATE TABLE IF NOT EXISTS grocery_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    meal_plan_id INTEGER NOT NULL,

    ingredient TEXT NOT NULL,

    quantity NUMERIC(12, 3),

    unit VARCHAR(50),

    is_bought BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_grocery_items_plan
        FOREIGN KEY (meal_plan_id)
        REFERENCES meal_plans(id)
        ON DELETE CASCADE,

    CONSTRAINT valid_grocery_quantity
        CHECK (quantity IS NULL OR quantity > 0),

    CONSTRAINT valid_ingredient
        CHECK (LENGTH(TRIM(ingredient)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_grocery_items_plan_id
ON grocery_items(meal_plan_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_grocery_unique_ingredient
ON grocery_items (
    meal_plan_id,
    LOWER(TRIM(ingredient)),
    COALESCE(LOWER(TRIM(unit)), '')
);