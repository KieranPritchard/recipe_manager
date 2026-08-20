// RecipeForm.tsx
import { useState } from "react";
import { recipeSchema } from "../../../../server/src/schemas/recipe.schema";
import axios from "axios";

// Local types for the array rows — id is UI-only bookkeeping,
// stripped out before validation against recipeSchema
type IngredientRow = { id: number; name: string; amount: number };
type NutritionRow = { id: number; name: string; amount: number };
type MethodRow = { id: number; value: string };

type Difficulty = "easy" | "medium" | "hard";

// Shape of the static (non-array) part of the form.
// userId is intentionally excluded — it's attached server-side
// from the authenticated session, not collected in the form
interface RecipeDetails {
    name: string;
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
    metadata?: string | null;
};
type RowErrors = Record<number, string | null>; // id -> message
type FormErrors = {
    details: DetailsErrors;
    ingredients: RowErrors;
    nutrition: RowErrors;
    method: RowErrors;
};

// Shared input/select/textarea classes, matching FormField.tsx exactly
// so every field in this form looks identical to your static ones
const fieldClass = (hasError: boolean) =>
    `w-full px-3 py-2 text-sm text-slate-900 bg-white border rounded-lg outline-none transition-all duration-150 ${
        hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-slate-300 hover:border-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
    }`;

export function RecipeForm() {
    // Counters for row ids, one per array, all starting at 0
    const [nextIngredientId, setNextIngredientId] = useState(1);
    const [nextNutritionId, setNextNutritionId] = useState(1);
    const [nextMethodId, setNextMethodId] = useState(1);

    // Static fields
    const [details, setDetails] = useState<RecipeDetails>({
        name: "",
        metadata: { serves: 1, prep: 0, cook: 0, difficulty: "easy" }
    });

    // Dynamic arrays, seeded with one empty row each so the form
    // isn't blank on load — ids start at 0, counters above start at 1
    const [ingredients, setIngredients] = useState<IngredientRow[]>([{ id: 0, name: "", amount: 0 }]);
    const [nutrition, setNutrition] = useState<NutritionRow[]>([{ id: 0, name: "", amount: 0 }]);
    const [method, setMethod] = useState<MethodRow[]>([{ id: 0, value: "" }]);

    const [errors, setErrors] = useState<FormErrors>({
        details: {},
        ingredients: {},
        nutrition: {},
        method: {}
    });

    // --- Static field handlers ---

    async function getCurrentUser() {
        try {
            const response = await axios.get("api/auth");
            return response.data.userId;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                // not logged in
                return null;
            }
            throw error;
        }
    }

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

    // --- Submit: assembles the full shape, validates once against

    const handleSubmit = () => {
        const candidate = {
            name: details.name,
            userId: getCurrentUser(),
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
            const [section, index] = issue.path;

            if (section === "name" || section === "metadata") {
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
        <div className="max-w-2xl mx-auto p-6">
            {/* --- Details --- */}
            <div className="flex flex-col space-y-1.5 mb-4">
                <label htmlFor="name" className="text-sm font-medium text-slate-700">
                    Name
                </label>
                <input
                    id="name"
                    name="name"
                    value={details.name}
                    onChange={e => handleDetailsChange("name", e.target.value)}
                    placeholder="Recipe name"
                    className={fieldClass(Boolean(errors.details.name))}
                />
                {errors.details.name && (
                    <span className="text-xs font-medium text-red-500 mt-1">{errors.details.name}</span>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1.5 mb-4">
                    <label htmlFor="serves" className="text-sm font-medium text-slate-700">
                        Serves
                    </label>
                    <input
                        id="serves"
                        name="serves"
                        type="number"
                        value={details.metadata.serves}
                        onChange={e => handleMetadataChange("serves", Number(e.target.value))}
                        placeholder="Serves"
                        className={fieldClass(Boolean(errors.details.metadata))}
                    />
                </div>

                <div className="flex flex-col space-y-1.5 mb-4">
                    <label htmlFor="difficulty" className="text-sm font-medium text-slate-700">
                        Difficulty
                    </label>
                    <select
                        id="difficulty"
                        value={details.metadata.difficulty}
                        onChange={e => handleMetadataChange("difficulty", e.target.value as Difficulty)}
                        className={fieldClass(Boolean(errors.details.metadata))}
                    >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>
                </div>

                <div className="flex flex-col space-y-1.5 mb-4">
                    <label htmlFor="prep" className="text-sm font-medium text-slate-700">
                        Prep Time (mins)
                    </label>
                    <input
                        id="prep"
                        name="prep"
                        type="number"
                        value={details.metadata.prep}
                        onChange={e => handleMetadataChange("prep", Number(e.target.value))}
                        placeholder="Prep time"
                        className={fieldClass(Boolean(errors.details.metadata))}
                    />
                </div>

                <div className="flex flex-col space-y-1.5 mb-4">
                    <label htmlFor="cook" className="text-sm font-medium text-slate-700">
                        Cook Time (mins)
                    </label>
                    <input
                        id="cook"
                        name="cook"
                        type="number"
                        value={details.metadata.cook}
                        onChange={e => handleMetadataChange("cook", Number(e.target.value))}
                        placeholder="Cook time"
                        className={fieldClass(Boolean(errors.details.metadata))}
                    />
                </div>
            </div>
            {errors.details.metadata && (
                <span className="text-xs font-medium text-red-500 -mt-2 mb-4 block">
                    {errors.details.metadata}
                </span>
            )}

            {/* --- Ingredients --- */}
            <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Ingredients</h3>
            <div className="space-y-3 mb-2">
                {ingredients.map(row => (
                    <div key={row.id} className="flex items-start gap-2">
                        <div className="flex-1">
                            <input
                                value={row.name}
                                onChange={e => updateIngredient(row.id, "name", e.target.value)}
                                placeholder="Ingredient"
                                className={fieldClass(Boolean(errors.ingredients[row.id]))}
                            />
                        </div>
                        <div className="w-28">
                            <input
                                type="number"
                                value={row.amount}
                                onChange={e => updateIngredient(row.id, "amount", Number(e.target.value))}
                                placeholder="Amount"
                                className={fieldClass(Boolean(errors.ingredients[row.id]))}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => removeIngredient(row.id)}
                            className="mt-2 text-slate-400 hover:text-red-500 transition-colors duration-150 px-1"
                            aria-label="Remove ingredient"
                        >
                            ✕
                        </button>
                        {errors.ingredients[row.id] && (
                            <span className="text-xs font-medium text-red-500 mt-1 basis-full">
                                {errors.ingredients[row.id]}
                            </span>
                        )}
                    </div>
                ))}
            </div>
            <button
                type="button"
                onClick={addIngredient}
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors duration-150 mb-4"
            >
                + Add ingredient
            </button>

            {/* --- Nutrition --- */}
            <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Nutrition</h3>
            <div className="space-y-3 mb-2">
                {nutrition.map(row => (
                    <div key={row.id} className="flex items-start gap-2">
                        <div className="flex-1">
                            <input
                                value={row.name}
                                onChange={e => updateNutrition(row.id, "name", e.target.value)}
                                placeholder="e.g. Calories"
                                className={fieldClass(Boolean(errors.nutrition[row.id]))}
                            />
                        </div>
                        <div className="w-28">
                            <input
                                type="number"
                                value={row.amount}
                                onChange={e => updateNutrition(row.id, "amount", Number(e.target.value))}
                                placeholder="Amount"
                                className={fieldClass(Boolean(errors.nutrition[row.id]))}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => removeNutrition(row.id)}
                            className="mt-2 text-slate-400 hover:text-red-500 transition-colors duration-150 px-1"
                            aria-label="Remove nutrition entry"
                        >
                            ✕
                        </button>
                        {errors.nutrition[row.id] && (
                            <span className="text-xs font-medium text-red-500 mt-1 basis-full">
                                {errors.nutrition[row.id]}
                            </span>
                        )}
                    </div>
                ))}
            </div>
            <button
                type="button"
                onClick={addNutrition}
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors duration-150 mb-4"
            >
                + Add nutrition entry
            </button>

            {/* --- Method --- */}
            <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Method</h3>
            <div className="space-y-3 mb-2">
                {method.map((row, index) => (
                    <div key={row.id} className="flex items-start gap-2">
                        <span className="text-sm font-medium text-slate-400 mt-2 w-5">{index + 1}.</span>
                        <div className="flex-1">
                            <textarea
                                value={row.value}
                                onChange={e => updateMethodStep(row.id, e.target.value)}
                                placeholder="Step description"
                                rows={2}
                                className={fieldClass(Boolean(errors.method[row.id]))}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => removeMethodStep(row.id)}
                            className="mt-2 text-slate-400 hover:text-red-500 transition-colors duration-150 px-1"
                            aria-label="Remove step"
                        >
                            ✕
                        </button>
                        {errors.method[row.id] && (
                            <span className="text-xs font-medium text-red-500 mt-1 basis-full">
                                {errors.method[row.id]}
                            </span>
                        )}
                    </div>
                ))}
            </div>
            <button
                type="button"
                onClick={addMethodStep}
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors duration-150 mb-6"
            >
                + Add step
            </button>

            <button
                type="button"
                onClick={handleSubmit}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors duration-150"
            >
                Save recipe
            </button>
        </div>
    );
}