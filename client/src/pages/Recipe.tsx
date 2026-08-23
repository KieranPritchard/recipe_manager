import axios, { type AxiosResponse } from "axios";
import React, { useEffect, useState } from "react";
import { type NavigateFunction, useNavigate, useParams } from "react-router-dom"
import { Sidebar } from "../components/ui/Sidebar";

// Stores the type for the difficulty
type Difficulty = "easy" | "medium" | "hard";

// Stores the data structure for the recipe data
interface RecipeData {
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

export default function Recipe(): React.JSX.Element {
    // Stores the recipe data — undefined until the fetch below resolves
    const [recipe, setRecipe] = useState<RecipeData>();

    // Brings in a navigation method
    const navigate: NavigateFunction = useNavigate();

    // Extracts the id from the parameter
    const { id } = useParams()

    // Use effect to check if the user is logged in based on backend.
    useEffect((): void => {
        // Defines the check user function
        const checkUser: () => Promise<void> = async (): Promise<void> => {
            try {
                const response: AxiosResponse = await axios.get("api/auth")

                // Checks if the status is 200 for authenticated
                if (response.status !== 200) {
                    // Redirects the user to the login page
                    navigate("/login")
                }
            } catch (error) {
                // Console logs the error
                console.log(error)

                // Redirects the user to the login page
                navigate("/login")
            }
        }

        // Calls the check user function
        checkUser().then((): void => {})
    }, [navigate])

    // Use effect to grab the recipe from the backend
    useEffect(():void => {
        // Function to fetch the recipe from the api
        const getRecipeFromApi:() => Promise<void> = async (): Promise<void> => {
            try {
                // Axios resolves successfully only for status codes 2xx
                const response:AxiosResponse = await axios.get<RecipeData>(`/api/recipes/${id}`);
                setRecipe(response.data);
            } catch (error) {
                // Catches 404 (Not Found), 400, or 500 status codes automatically
                console.error("Failed to load recipe:", error);
                navigate("/recipes");
            }
        };

        // Checks if there is an id
        if (id) {
            getRecipeFromApi();
        }
    }, [id, navigate]);

    // Guards the render below against recipe still being undefined —
    // avoids crashing on recipe.name etc before the fetch resolves
    if (!recipe) {
        return (
            <div className="flex h-screen">
                <Sidebar />
                <main className="flex-1 flex items-center justify-center bg-slate-50">
                    <span className="text-sm text-slate-500">Loading recipe...</span>
                </main>
            </div>
        );
    }

    return (
        <div className="flex h-screen">
            <Sidebar />
            <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12 overflow-hidden">
                <div className="w-full max-w-2xl h-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 overflow-y-auto">
                    {/* Displays the title of the recipe*/}
                    <div className="mb-6">
                        <h1 className="font-bold text-2xl text-slate-900 tracking-tight">{recipe.name}</h1>
                    </div>

                    {/* Displays the metadata of the recipe*/}
                    <div className={"grid grid-cols-2 gap-4"}>
                        {/* Displays the serves for the recipe */}
                        <div className="flex flex-col space-y-1.5 mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Serves</h3>
                            <span className="text-xs text-slate-500 mt-1">{recipe.metadata.serves}</span>
                        </div>

                        {/* Displays difficulty*/}
                        <div className="flex flex-col space-y-1.5 mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Difficulty</h3>
                            <span className="text-xs text-slate-500 mt-1 capitalize">{recipe.metadata.difficulty}</span>
                        </div>

                        {/* Displays prep time*/}
                        <div className="flex flex-col space-y-1.5 mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Prep Time (mins)</h3>
                            <span className="text-xs text-slate-500 mt-1">{recipe.metadata.prep}</span>
                        </div>

                        {/* Displays cook time*/}
                        <div className="flex flex-col space-y-1.5 mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Cook Time (mins)</h3>
                            <span className="text-xs text-slate-500 mt-1">{recipe.metadata.cook}</span>
                        </div>
                    </div>

                    {/* Ingredients fields */}
                    <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Ingredients</h3>
                    <div className="space-y-3">
                        {recipe.ingredients.map((row, index): React.ReactElement => (
                            <div key={`${row.name}-${index}`} className="flex items-start gap-2">
                                <div className="flex-1">
                                    <h4 className="text-sm font-medium text-slate-700">{row.name}</h4>
                                </div>
                                <div className="w-28">
                                    <span className="text-sm font-medium text-slate-500">{row.amount}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Nutrition */}
                    <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Nutrition</h3>
                    <div className="space-y-3">
                        {recipe.nutrition.map((row, index): React.ReactElement => (
                            <div key={`${row.name}-${index}`} className="flex items-start gap-2">
                                <div className="flex-1">
                                    <h4 className="text-sm font-medium text-slate-700">{row.name}</h4>
                                </div>
                                <div className="w-28">
                                    <span className="text-sm font-medium text-slate-500">{row.amount}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Method */}
                    <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-2">Method</h3>
                    <div className="space-y-3 mb-2">
                        {recipe.method.map((step, index): React.ReactElement => (
                            <div key={index} className="flex items-start gap-2">
                                <span className="text-sm font-medium text-slate-400 mt-2 w-5">{index + 1}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-slate-500">
                                        {step}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </main>
        </div>
    )
}