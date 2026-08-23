import { Link } from "react-router-dom";
import { Trash, Edit3Icon } from "lucide-react";
import {useNavigate} from "react-router-dom";

// Exports the recipe type
export interface Recipe {
    _id: string;
    title: string;
    metadata: {
        serves: number | string;
        difficulty: string;
        prep: number | string;
        cook: number | string;
    };
}

// Stores the props for the recipe cards
interface RecipeCardProps {
    recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
    // Sets up the navigation hook
    const navigate = useNavigate();

    // Function to handle the edits
    const handleEdit:()=>void = ():void => {
        // Redirects the user to the correct page
        navigate(`/edit-recipe/${recipe._id}`)
    }

    return (
        <div className="w-full bg-white p-5 rounded-xl shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow">
            <div className="mb-4">
                <h3 className="font-bold text-xl text-slate-900 tracking-tight">
                    {recipe.name}
                </h3>

                <div className="grid grid-cols-2 gap-3 mt-4">
                    <p className="text-sm text-slate-500">
                        Serves <span className="font-semibold text-slate-900">{recipe.metadata.serves}</span>
                    </p>
                    <p className="text-sm text-slate-500">
                        Difficulty <span className="font-semibold text-slate-900">{recipe.metadata.difficulty}</span>
                    </p>
                    <p className="text-sm text-slate-500">
                        Prep Time <span className="font-semibold text-slate-900">{recipe.metadata.prep}m</span>
                    </p>
                    <p className="text-sm text-slate-500">
                        Cook Time <span className="font-semibold text-slate-900">{recipe.metadata.cook}m</span>
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4">
                <Link
                    to={`/recipes/${recipe._id}`}
                    className="font-semibold text-sm text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
                >
                    View Recipe
                </Link>

                <div className="flex items-center gap-2">
                    <button
                        onClick={():void => handleEdit()}
                        type="button"
                        className="p-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        aria-label="Edit recipe"
                    >
                        <Edit3Icon className="w-4 h-4" />
                    </button>

                    <button
                        type="button"
                        className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        aria-label="Delete recipe"
                    >
                        <Trash className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}