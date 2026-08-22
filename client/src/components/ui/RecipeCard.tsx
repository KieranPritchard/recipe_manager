import React from "react";
import {Link} from "react-router-dom";
import {Trash, Edit3Icon, Edit3} from "lucide-react";

export function RecipeCard(recipe: object) {
    return (
        <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-slate-200/80">
            {/* Header showing the basic information about the recipe */}
            <div className="mb-6">
                <h3 className="font-bold text-2xl text-slate-900 tracking-tight">Sign In</h3>

                <div className="grid grid-cols-2 gap-4 mt-4">
                    <p className="text-sm text-slate-500 mt-1">
                        Serves <span className="font-bold text-slate-900">{recipe.metadata.serves}</span>
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                        Difficulty <span className="font-bold text-slate-900">{recipe.metadata.difficulty}</span>
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                        Prep Time (Mins) <span className="font-bold text-slate-900">{recipe.metadata.prep}</span>
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                        Cook Time (Mins) <span className="font-bold text-slate-900">{recipe.metadata.cook}</span>
                    </p>
                </div>

                <div className="flex justify-between text-sm text-slate-600 pt-3 border-t border-slate-100">
                    <Link
                        to="/recipe/{recipe._id}"
                        className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
                    >
                        View Recipe
                    </Link>

                    <div>
                        <button
                            className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium py-2.5 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                        >
                            <Edit3Icon />
                        </button>

                        <button
                            className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium py-2.5 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                        >
                            <Trash />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}