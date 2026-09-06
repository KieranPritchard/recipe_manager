import { Plus } from "lucide-react";
import { Sidebar } from "../components/ui/Sidebar";
import {type Recipe, RecipeCard} from "../components/ui/RecipeCard";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import React, {useEffect, useState} from "react";
import axios, {type AxiosResponse} from "axios";

export default function Recipes():React.JSX.Element {
    // State to store the recipes and current user
    const [currentRecipes, setCurrentRecipes] = useState<Recipe[]>([]);
    const [currentUserId, setCurrentUserId] = useState<string>()

    // Brings in a navigation method
    const navigate:NavigateFunction = useNavigate();

    // Use effect to check if the user function is working
    useEffect((): void => {
        // Defines the check user function
        const checkUser: () => Promise<void> = async (): Promise<void> => {
            try {
                // Added leading slash for absolute route targeting
                const response: AxiosResponse<{ userId: string }> = await axios.get("/api/auth", {
                    withCredentials: true,
                });

                if (response.status === 200) {
                    setCurrentUserId(response.data.userId);
                } else {
                    setCurrentUserId(undefined);
                    navigate("/login");
                }
            } catch (error) {
                console.error("Authentication failed:", error);
                setCurrentUserId(undefined); // Clear stale user state
                navigate("/login");
            }
        };

        checkUser().then((): void => {});
    }, [navigate]);

    // Use effect to load in the recipes from the database
    // Use effect to load in the recipes from the database
    useEffect(() => {
        let isMounted = true;

        // Defines the fetch recipes function
        const fetchRecipes: () => Promise<void> = async (): Promise<void> => {
            try {
                // Gets a response from the api
                const response: AxiosResponse = await axios.get("/api/recipes", {
                    withCredentials: true,
                });

                // Checks if the status is not 200
                if (response.status < 200 || response.status >= 300) {
                    // Redirects the user to the login page
                    navigate("/login");
                    return;
                }

                if (isMounted) {
                    // Stores the recipes
                    const recipesData: Recipe[] = response.data.recipes;

                    // Filters the recipe to the current user
                    const userRecipes: Recipe[] = recipesData.filter(
                        (recipe: Recipe) => recipe.userId === currentUserId
                    );

                    // Sets the user recipes
                    setCurrentRecipes(userRecipes);
                }
            } catch (error) {
                // Logs the error to the console
                console.log(error);
                // Redirects the user to the login page
                navigate("/login");
            }
        };

        fetchRecipes().then((): void => {});

        return (): void => {
            isMounted = false;
        };
    }, [currentUserId, navigate]);

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12">
                <div className="flex justify-between w-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 gap-2">
                    <h1 className="text-2xl font-bold m-0 text-slate-800">Recipes</h1>
                    <div>
                        <button 
                            className="flex gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                            onClick={():void | Promise<void> => navigate("/new-recipe/")}
                        >
                            <Plus />Add Recipe
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 mt-3 gap-2 w-full">
                    {currentRecipes.map(currentRecipe => (
                        <RecipeCard
                            key={currentRecipe._id}
                            recipe={currentRecipe}
                            onDelete={(deletedId: string) => {
                                setCurrentRecipes(prev => prev.filter(r => r._id !== deletedId));
                            }}
                        />
                    ))}
                </div>
            </main>
        </div>
    );
}