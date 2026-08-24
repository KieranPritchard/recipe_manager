import React, {useEffect, useState} from "react";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios, {type AxiosResponse} from "axios";
import type {RecipeData} from "../../types/RecipeData";
import {RecipeForm} from "./RecipeForm";

// Stores the recipes forms interface
interface EditRecipeFormProps {
    id: string;
}

export function EditRecipeForm({id}: EditRecipeFormProps): React.JSX.Element {
    // Stores the recipe data for use with editing
    const [recipeData, setRecipeData] = useState<RecipeData | null>(null)

    // Brings in the navigation hook
    const navigate: NavigateFunction = useNavigate();

    // Use effect to grab the recipe
    useEffect((): void => {
        const fetchRecipe: () => Promise<void> = async () => {
            try {
                // Sends a request for the recipe to the api and logs it to the console
                const response: AxiosResponse = await axios.get(`/api/recipes/${id}`)
                console.log("[edit recipe] raw response.data:", response.data)

                // Checks the status code and acts accordingly
                if (response.status !== 200) {
                    navigate("/recipes")
                    return
                }

                // Sets the recipe data
                setRecipeData(response.data)
            } catch (error) {
                // Logs the errors
                console.log(error)
                navigate("/recipes")
            }
        }

        // Calls the fetch recipe function
        fetchRecipe().then((): void => {})
    }, [id, navigate])

    // Checks if there isn't recipe data yet
    if (!recipeData) {
        return <p className="text-sm text-slate-500">Loading recipe...</p>
    }

    return (
        <RecipeForm
            recipeId={id}
            initialRecipe={{
                name: recipeData.name,
                metadata: recipeData.metadata,
                ingredients: recipeData.ingredients,
                nutrition: recipeData.nutrition,
                method: recipeData.method
            }}
            onSuccess={() => navigate(`/recipes/${id}`)}
        />
    );
}