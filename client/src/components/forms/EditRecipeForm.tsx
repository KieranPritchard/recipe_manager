import React, {useEffect, useState} from "react";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios, {type AxiosResponse} from "axios";
import type {RecipeData} from "../../types/RecipeData";
import {RecipeForm} from "./RecipeForm";

interface EditRecipeFormProps {
    id: string;
}

export function EditRecipeForm({id}: EditRecipeFormProps): React.JSX.Element {
    const [recipeData, setRecipeData] = useState<RecipeData | null>(null)

    const navigate: NavigateFunction = useNavigate();

    useEffect((): void => {
        const fetchRecipe: () => Promise<void> = async () => {
            try {
                const response: AxiosResponse = await axios.get(`/api/recipes/${id}`)
                console.log("[edit recipe] raw response.data:", response.data)

                if (response.status !== 200) {
                    navigate("/recipes")
                    return
                }

                setRecipeData(response.data)
            } catch (error) {
                console.log(error)
                navigate("/recipes")
            }
        }

        fetchRecipe().then((): void => {})
    }, [id, navigate])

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