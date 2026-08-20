// RecipeForm.tsx
import { useState } from "react";
import { recipeSchema } from "../../../../server/src/schemas/recipe.schema";

// Local types for the array rows — id is UI-only bookkeeping,
// stripped out before validation against recipeSchema
type IngredientRow = { id: number; name: string; amount: number };
type NutritionRow = { id: number; name: string; amount: number };
type MethodRow = { id: number; value: string };

type Difficulty = "easy" | "medium" | "hard";

// Shape of the static (non-array) part of the form
interface RecipeDetails {
    name: string;
    userId: string;
    metadata: {
        serves: number;
        prep: number;
        cook: number;
        difficulty: Difficulty;
    };
}

// Error shapes, one per section, mirroring the schema structure
type DetailsErrors = {
    name?: string | null;
    userId?: string | null;
    metadata?: string | null;
};
type RowErrors = Record<number, string | null>; // id -> message
type FormErrors = {
    details: DetailsErrors;
    ingredients: RowErrors;
    nutrition: RowErrors;
    method: RowErrors;
};

export function RecipeForm() {
    // Counters for row ids, one per array, all starting at 0
    const [nextIngredientId, setNextIngredientId] = useState(0);
    const [nextNutritionId, setNextNutritionId] = useState(0);
    const [nextMethodId, setNextMethodId] = useState(0);

    // Static fields
    const [details, setDetails] = useState<RecipeDetails>({
        name: "",
        userId: "",
        metadata: { serves: 1, prep: 0, cook: 0, difficulty: "easy" }
    });

    // Dynamic arrays, seeded with one empty row each so the form
    // isn't blank on load
    const [ingredients, setIngredients] = useState<IngredientRow[]>([{ id: 0, name: "", amount: 0 }]);
    const [nutrition, setNutrition] = useState<NutritionRow[]>([{ id: 0, name: "", amount: 0 }]);
    const [method, setMethod] = useState<MethodRow[]>([{ id: 0, value: "" }]);

    // Bumps the seed counters past the initial rows above
    useState(() => {
        setNextIngredientId(1);
        setNextNutritionId(1);
        setNextMethodId(1);
    });

    const [errors, setErrors] = useState<FormErrors>({
        details: {},
        ingredients: {},
        nutrition: {},
        method: {}
    });

    // --- Static field handlers ---

    const handleDetailsChange = <K extends keyof RecipeDetails>(name: K, value: RecipeDetails[K]) => {
        setDetails(prev => ({ ...prev, [name]: value }));
    };

    const handleMetadataChange = <K extends keyof RecipeDetails["metadata"]>(
        name: K,
        value: RecipeDetails["metadata"][K]
    ) => {
        setDetails(prev => ({ ...prev, metadata: { ...prev.metadata, [name]: value } }));
    };

    // --- Ingredient row handlers ---

    const addIngredient = () => {
        setIngredients(prev => [...prev, { id: nextIngredientId, name: "", amount: 0 }]);
        setNextIngredientId(id => id + 1);
    };

    const removeIngredient = (id: number) => {
        setIngredients(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.ingredients };
            delete next[id];
            return { ...prev, ingredients: next };
        });
    };

    const updateIngredient = (id: number, field: "name" | "amount", value: string | number) => {
        setIngredients(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    // --- Nutrition row handlers (identical shape to ingredients) ---

    const addNutrition = () => {
        setNutrition(prev => [...prev, { id: nextNutritionId, name: "", amount: 0 }]);
        setNextNutritionId(id => id + 1);
    };

    const removeNutrition = (id: number) => {
        setNutrition(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.nutrition };
            delete next[id];
            return { ...prev, nutrition: next };
        });
    };

    const updateNutrition = (id: number, field: "name" | "amount", value: string | number) => {
        setNutrition(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    // --- Method row handlers (plain strings, no field name needed) ---

    const addMethodStep = () => {
        setMethod(prev => [...prev, { id: nextMethodId, value: "" }]);
        setNextMethodId(id => id + 1);
    };

    const removeMethodStep = (id: number) => {
        setMethod(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.method };
            delete next[id];
            return { ...prev, method: next };
        });
    };

    const updateMethodStep = (id: number, value: string) => {
        setMethod(prev => prev.map(row => (row.id === id ? { ...row, value } : row)));
    };

    // --- Submit: strips ids, assembles the full shape, validates once
    // against recipeSchema as the single source of truth ---

    const handleSubmit = () => {
        const candidate = {
            name: details.name,
            userId: details.userId,
            metadata: details.metadata,
            ingredients: ingredients.map(({ name, amount }) => ({ name, amount })),
            nutrition: nutrition.map(({ name, amount }) => ({ name, amount })),
            method: method.map(row => row.value)
        };

        const result = recipeSchema.safeParse(candidate);

        if (result.success) {
            setErrors({ details: {}, ingredients: {}, nutrition: {}, method: {} });
            console.log("Recipe ready to save:", result.data);
            // e.g. POST result.data to your Express API here
            return;
        }

        // Walks the zod issues and routes each one back to the section
        // and row it came from, using issue.path to figure out where
        const nextErrors: FormErrors = { details: {}, ingredients: {}, nutrition: {}, method: {} };

        result.error.issues.forEach(issue => {
            const [section, index, field] = issue.path;

            if (section === "name" || section === "userId" || section === "metadata") {
                nextErrors.details[section as keyof DetailsErrors] = issue.message;
                return;
            }

            if (section === "ingredients" && typeof index === "number") {
                const rowId = ingredients[index]?.id;
                if (rowId !== undefined) nextErrors.ingredients[rowId] = issue.message;
                return;
            }

            if (section === "nutrition" && typeof index === "number") {
                const rowId = nutrition[index]?.id;
                if (rowId !== undefined) nextErrors.nutrition[rowId] = issue.message;
                return;
            }

            if (section === "method" && typeof index === "number") {
                const rowId = method[index]?.id;
                if (rowId !== undefined) nextErrors.method[rowId] = issue.message;
            }
        });

        setErrors(nextErrors);
    };

    return (
        <div className="flex flex-col">
            {/* --- Details --- */}
            <input
                value={details.name}
                onChange={e => handleDetailsChange("name", e.target.value)}
                placeholder="Recipe name"
            />
            {errors.details.name && <span style={{ color: "red" }}>{errors.details.name}</span>}

            <input
                value={details.userId}
                onChange={e => handleDetailsChange("userId", e.target.value)}
                placeholder="User ID"
            />
            {errors.details.userId && <span style={{ color: "red" }}>{errors.details.userId}</span>}

            <input
                type="number"
                value={details.metadata.serves}
                onChange={e => handleMetadataChange("serves", Number(e.target.value))}
                placeholder="Serves"
            />
            <input
                type="number"
                value={details.metadata.prep}
                onChange={e => handleMetadataChange("prep", Number(e.target.value))}
                placeholder="Prep time (mins)"
            />
            <input
                type="number"
                value={details.metadata.cook}
                onChange={e => handleMetadataChange("cook", Number(e.target.value))}
                placeholder="Cook time (mins)"
            />
            <select
                value={details.metadata.difficulty}
                onChange={e => handleMetadataChange("difficulty", e.target.value as Difficulty)}
            >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
            </select>
            {errors.details.metadata && <span style={{ color: "red" }}>{errors.details.metadata}</span>}

            {/* --- Ingredients --- */}
            <h3>Ingredients</h3>
            {ingredients.map(row => (
                <div key={row.id}>
                    <input
                        value={row.name}
                        onChange={e => updateIngredient(row.id, "name", e.target.value)}
                        placeholder="Ingredient"
                    />
                    <input
                        type="number"
                        value={row.amount}
                        onChange={e => updateIngredient(row.id, "amount", Number(e.target.value))}
                        placeholder="Amount"
                    />
                    <button type="button" onClick={() => removeIngredient(row.id)}>✕</button>
                    {errors.ingredients[row.id] && <span style={{ color: "red" }}>{errors.ingredients[row.id]}</span>}
                </div>
            ))}
            <button type="button" onClick={addIngredient}>Add ingredient</button>

            {/* --- Nutrition --- */}
            <h3>Nutrition</h3>
            {nutrition.map(row => (
                <div key={row.id}>
                    <input
                        value={row.name}
                        onChange={e => updateNutrition(row.id, "name", e.target.value)}
                        placeholder="e.g. Calories"
                    />
                    <input
                        type="number"
                        value={row.amount}
                        onChange={e => updateNutrition(row.id, "amount", Number(e.target.value))}
                        placeholder="Amount"
                    />
                    <button type="button" onClick={() => removeNutrition(row.id)}>✕</button>
                    {errors.nutrition[row.id] && <span style={{ color: "red" }}>{errors.nutrition[row.id]}</span>}
                </div>
            ))}
            <button type="button" onClick={addNutrition}>Add nutrition entry</button>

            {/* --- Method --- */}
            <h3>Method</h3>
            {method.map(row => (
                <div key={row.id}>
                    <textarea
                        value={row.value}
                        onChange={e => updateMethodStep(row.id, e.target.value)}
                        placeholder="Step description"
                    />
                    <button type="button" onClick={() => removeMethodStep(row.id)}>✕</button>
                    {errors.method[row.id] && <span style={{ color: "red" }}>{errors.method[row.id]}</span>}
                </div>
            ))}
            <button type="button" onClick={addMethodStep}>Add step</button>

            <button type="button" onClick={handleSubmit}>Save recipe</button>
        </div>
    );
}