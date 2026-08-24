// RecipeForm.tsx
import React, { useState } from "react";
import { z } from "zod";
import { recipeSchema } from "../../../../server/src/schemas/recipe.schema";
import axios, { type AxiosResponse } from "axios";

// userId isn't collected client-side, it's attached server-side from
// the session — so validate against everything except that field
const clientRecipeSchema = recipeSchema.omit({ userId: true });

// Derived straight from the schema, so this stays in sync automatically
// if recipe.schema.ts ever changes shape — this is what a parent page
// needs to hand in as default values
type RecipeFormValues = z.infer<typeof clientRecipeSchema>;

// Local types for the array rows — id is UI-only bookkeeping,
// stripped out before validation against recipeSchema
type IngredientRow = { id: number; name: string; amount: number };
type NutritionRow = { id: number; name: string; amount: number };
type MethodRow = { id: number; value: string };

type Difficulty = "easy" | "medium" | "hard";

// Shape of the static (non-array) part of the form
interface RecipeDetails {
    name: string;
    metadata: {
        serves: number;
        prep: number;
        cook: number;
        difficulty: Difficulty;
    };
}

// Error shapes, one per section, mirroring the schema structure.
// metadata is now one slot per field instead of one shared string —
// otherwise a bad "cook" value red-outlines serves/prep/difficulty too
type DetailsErrors = {
    name?: string | null;
    metadata?: Partial<Record<keyof RecipeDetails["metadata"], string | null>>;
};

// Stores the row errors
type RowErrors = Record<number, string | null>; // id -> message

// Stores the form errors
type FormErrors = {
    details: DetailsErrors;
    ingredients: RowErrors;
    nutrition: RowErrors;
    method: RowErrors;
};

// Shared input/select/textarea classes, matching FormField.tsx exactly
// so every field in this form looks identical to your static ones
const fieldClass: (hasError: boolean) => string = (hasError: boolean): string =>
    `w-full px-3 py-2 text-sm text-slate-900 bg-white border rounded-lg outline-none transition-all duration-150 ${
        hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-slate-300 hover:border-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
    }`;

// Turns a flat {name, amount}[] (what the API/schema stores) into
// row objects with UI-only sequential ids. Falls back to a single
// blank row so the section isn't empty when there's nothing to seed.
function toAmountRows<T extends { name: string; amount: number }>(
    items: readonly T[] | undefined
): IngredientRow[] {
    if (!items || items.length === 0) return [{ id: 0, name: "", amount: 0 }];
    return items.map((item, index) => ({ id: index, name: item.name, amount: item.amount }));
}

// Same idea for method steps, which are plain strings rather than objects
function toMethodRows(steps: readonly string[] | undefined): MethodRow[] {
    if (!steps || steps.length === 0) return [{ id: 0, value: "" }];
    return steps.map((value, index) => ({ id: index, value }));
}

interface RecipeFormProps {
    // Default values for editing an existing recipe. Omit for a
    // blank "new recipe" form.
    initialRecipe?: RecipeFormValues;
    // When present, submit does a PUT to /api/recipes/:recipeId
    // (edit) instead of a POST to /api/recipes (create).
    recipeId?: string;
    // Called with the server response body after a successful save,
    // so the parent page can redirect, show a toast, etc.
    onSuccess?: (data: unknown) => void;
}

export function RecipeForm({ initialRecipe, recipeId, onSuccess }: RecipeFormProps): React.JSX.Element {
    // Counters for row ids, one per array. Start after whatever rows
    // were seeded from initialRecipe so newly-added rows never collide
    // with an existing row's id.
    const [nextIngredientId, setNextIngredientId] = useState(
        () => toAmountRows(initialRecipe?.ingredients).length
    );
    const [nextNutritionId, setNextNutritionId] = useState(
        () => toAmountRows(initialRecipe?.nutrition).length
    );
    const [nextMethodId, setNextMethodId] = useState(
        () => toMethodRows(initialRecipe?.method).length
    );

    const [details, setDetails] = useState<RecipeDetails>(() => ({
        name: initialRecipe?.name ?? "",
        metadata: {
            serves: initialRecipe?.metadata?.serves ?? 1,
            prep: initialRecipe?.metadata?.prep ?? 1,
            cook: initialRecipe?.metadata?.cook ?? 1,
            difficulty: (initialRecipe?.metadata?.difficulty as Difficulty) ?? "easy"
        }
    }));

    // Dynamic arrays, seeded from initialRecipe if given, otherwise a
    // single empty row each so the form isn't blank on load
    const [ingredients, setIngredients] = useState<IngredientRow[]>(() =>
        toAmountRows(initialRecipe?.ingredients)
    );
    const [nutrition, setNutrition] = useState<NutritionRow[]>(() =>
        toAmountRows(initialRecipe?.nutrition)
    );
    const [method, setMethod] = useState<MethodRow[]>(() => toMethodRows(initialRecipe?.method));

    const [errors, setErrors] = useState<FormErrors>({
        details: {},
        ingredients: {},
        nutrition: {},
        method: {}
    });

    // Tracks submit state so the button can't be double-clicked into
    // firing two requests, and so we can show something while it's in flight
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // --- Static field handlers ---

    const handleDetailsChange = <K extends keyof RecipeDetails>(name: K, value: RecipeDetails[K]) => {
        console.log("[details] change:", name, value);
        setDetails(prev => ({ ...prev, [name]: value }));
    };

    const handleMetadataChange = <K extends keyof RecipeDetails["metadata"]>(
        name: K,
        value: RecipeDetails["metadata"][K]
    ) => {
        console.log("[metadata] change:", name, value);
        setDetails(prev => ({ ...prev, metadata: { ...prev.metadata, [name]: value } }));
    };

    // --- Ingredient row handlers ---

    const addIngredient = () => {
        console.log("[ingredients] add row, new id:", nextIngredientId);
        setIngredients(prev => [...prev, { id: nextIngredientId, name: "", amount: 0 }]);
        setNextIngredientId(id => id + 1);
    };

    const removeIngredient = (id: number) => {
        console.log("[ingredients] remove row:", id);
        setIngredients(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.ingredients };
            delete next[id];
            return { ...prev, ingredients: next };
        });
    };

    const updateIngredient = (id: number, field: "name" | "amount", value: string | number) => {
        console.log("[ingredients] update row:", id, field, value);
        setIngredients(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    // --- Nutrition row handlers (identical shape to ingredients) ---

    const addNutrition = () => {
        console.log("[nutrition] add row, new id:", nextNutritionId);
        setNutrition(prev => [...prev, { id: nextNutritionId, name: "", amount: 0 }]);
        setNextNutritionId(id => id + 1);
    };

    const removeNutrition = (id: number) => {
        console.log("[nutrition] remove row:", id);
        setNutrition(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.nutrition };
            delete next[id];
            return { ...prev, nutrition: next };
        });
    };

    const updateNutrition = (id: number, field: "name" | "amount", value: string | number) => {
        console.log("[nutrition] update row:", id, field, value);
        setNutrition(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    // --- Method row handlers (plain strings, no field name needed) ---

    const addMethodStep = () => {
        console.log("[method] add row, new id:", nextMethodId);
        setMethod(prev => [...prev, { id: nextMethodId, value: "" }]);
        setNextMethodId(id => id + 1);
    };

    const removeMethodStep = (id: number) => {
        console.log("[method] remove row:", id);
        setMethod(prev => prev.filter(row => row.id !== id));
        setErrors(prev => {
            const next = { ...prev.method };
            delete next[id];
            return { ...prev, method: next };
        });
    };

    const updateMethodStep = (id: number, value: string) => {
        console.log("[method] update row:", id, value);
        setMethod(prev => prev.map(row => (row.id === id ? { ...row, value } : row)));
    };

    // --- Submit: assembles the full shape, validates once, then posts/puts ---

    const handleSubmit = async () => {
        // userId isn't collected here, it comes from the session server-side
        const candidate = {
            name: details.name,
            metadata: details.metadata,
            ingredients: ingredients.map(({ name, amount }) => ({ name, amount })),
            nutrition: nutrition.map(({ name, amount }) => ({ name, amount })),
            method: method.map(row => row.value)
        };

        console.log("[submit] candidate before validation:", candidate);

        const result = clientRecipeSchema.safeParse(candidate);

        if (!result.success) {
            console.log("[submit] validation FAILED, issues:", result.error.issues);

            const nextErrors: FormErrors = { details: {}, ingredients: {}, nutrition: {}, method: {} };

            result.error.issues.forEach(issue => {
                console.log("[submit] routing issue:", issue.path, "->", issue.message);
                const [section, index] = issue.path;

                if (section === "name") {
                    nextErrors.details.name = issue.message;
                    return;
                }

                if (section === "metadata") {
                    const metadataField = issue.path[1];
                    nextErrors.details.metadata = {
                        ...nextErrors.details.metadata,
                        ...(typeof metadataField === "string"
                            ? { [metadataField]: issue.message }
                            : {})
                    };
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
                    return;
                }

                setSubmitError(prev => prev ?? issue.message);
            });

            console.log("[submit] final error state:", nextErrors);
            setErrors(nextErrors);
            return;
        }

        console.log("[submit] validation PASSED, posting:", result.data);

        setErrors({ details: {}, ingredients: {}, nutrition: {}, method: {} });
        setSubmitError(null);
        setSubmitting(true);

        try {
            // Session cookie carries the userId, so it's not in the body.
            // Edit mode (recipeId present) PUTs to the existing recipe;
            // create mode POSTs a new one.
            const response: AxiosResponse = recipeId
                ? await axios.put(`/api/recipes/${recipeId}`, result.data, { withCredentials: true })
                : await axios.post("/api/recipes", result.data, { withCredentials: true });

            console.log("[submit] recipe saved, response:", response.status, response.data);
            onSuccess?.(response.data);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log("[submit] axios error:", error.response?.status, error.response?.data ?? error.message);
            } else {
                console.log("[submit] non-axios error:", error);
            }

            if (axios.isAxiosError(error) && error.response?.status === 401) {
                setSubmitError("You need to be logged in to save a recipe.");
            } else {
                setSubmitError("Something went wrong saving the recipe. Try again.");
            }
        } finally {
            console.log("[submit] done, submitting -> false");
            setSubmitting(false);
        }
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
                        className={fieldClass(Boolean(errors.details.metadata?.serves))}
                    />
                    {errors.details.metadata?.serves && (
                        <span className="text-xs font-medium text-red-500 mt-1">
                            {errors.details.metadata.serves}
                        </span>
                    )}
                </div>

                <div className="flex flex-col space-y-1.5 mb-4">
                    <label htmlFor="difficulty" className="text-sm font-medium text-slate-700">
                        Difficulty
                    </label>
                    <select
                        id="difficulty"
                        value={details.metadata.difficulty}
                        onChange={e => handleMetadataChange("difficulty", e.target.value as Difficulty)}
                        className={fieldClass(Boolean(errors.details.metadata?.difficulty))}
                    >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>
                    {errors.details.metadata?.difficulty && (
                        <span className="text-xs font-medium text-red-500 mt-1">
                            {errors.details.metadata.difficulty}
                        </span>
                    )}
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
                        className={fieldClass(Boolean(errors.details.metadata?.prep))}
                    />
                    {errors.details.metadata?.prep && (
                        <span className="text-xs font-medium text-red-500 mt-1">
                            {errors.details.metadata.prep}
                        </span>
                    )}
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
                        className={fieldClass(Boolean(errors.details.metadata?.cook))}
                    />
                    {errors.details.metadata?.cook && (
                        <span className="text-xs font-medium text-red-500 mt-1">
                            {errors.details.metadata.cook}
                        </span>
                    )}
                </div>
            </div>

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

            {submitError && (
                <span className="text-xs font-medium text-red-500 mb-2 block">{submitError}</span>
            )}

            <button
                type="button"
                onClick={() => {
                    console.log("[submit] button click registered");
                    handleSubmit();
                }}
                disabled={submitting}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors duration-150"
            >
                {submitting ? "Saving..." : recipeId ? "Update recipe" : "Save recipe"}
            </button>
        </div>
    );
}