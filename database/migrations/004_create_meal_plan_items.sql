CREATE TABLE IF NOT EXISTS meal_plan_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    meal_plan_id INTEGER NOT NULL,

    recipe_id INTEGER NOT NULL
        CHECK (recipe_id > 0),

    day_of_week VARCHAR(10) NOT NULL,

    meal_type VARCHAR(20) NOT NULL,

    servings INTEGER NOT NULL DEFAULT 1
        CHECK (servings > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_meal_plan_items_plan
        FOREIGN KEY (meal_plan_id)
        REFERENCES meal_plans(id)
        ON DELETE CASCADE,

    CONSTRAINT valid_day_of_week
        CHECK (
            day_of_week IN (
                'monday',
                'tuesday',
                'wednesday',
                'thursday',
                'friday',
                'saturday',
                'sunday'
            )
        ),

    CONSTRAINT valid_meal_type
        CHECK (
            meal_type IN (
                'breakfast',
                'lunch',
                'dinner'
            )
        ),

    CONSTRAINT unique_meal_plan_item
        UNIQUE (
            meal_plan_id,
            recipe_id,
            day_of_week,
            meal_type
        )
);

CREATE INDEX IF NOT EXISTS idx_meal_plan_items_plan_id
ON meal_plan_items(meal_plan_id);