// Stores the type for the difficulty
type Difficulty = "easy" | "medium" | "hard";

// Stores the data structure for the recipe data
export interface RecipeData {
    _id: string;
    name: string;
    userId: string;
    metadata: {
        serves: number;
        prep: number;
        cook: number;
        difficulty: Difficulty;
    };
    ingredients: { name: string; amount: number }[];
    nutrition: { name: string; amount: number }[];
    method: string[];
}