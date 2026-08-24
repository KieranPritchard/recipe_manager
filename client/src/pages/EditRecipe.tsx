import {type NavigateFunction, useNavigate, useParams} from "react-router-dom";
import React, {useEffect, useState} from "react";
import axios, {AxiosResponse} from "axios";
import {Sidebar} from "../components/ui/Sidebar";
import {RecipeForm} from "../components/forms/RecipeForm";

export default function EditRecipe() {
    // Stores the recipe data in state
    const [recipeData, setRecipeData] = useState({})

    // Brings in the navigation function
    const navigate:NavigateFunction = useNavigate();

    // Stores the parameters
    const {id} = useParams();

    // Use effect to check if the user is logged in based on backend
    useEffect(():void => {
        // Defines the check user function
        const checkUser:() => Promise<void> = async ():Promise<void> => {
            try{
                const response:AxiosResponse = await axios.get("api/auth")

                // Checks if the status is 200 for authenticated
                if (response.status !== 200) {
                    // Redirects the user to the login page
                    navigate("/login")
                }
            } catch (error) {
                // Logs the console
                console.log(error)

                // Redirects the user to the login page
                navigate("/login")
            }
        }

        // Calls the check user function
        checkUser().then(():void => {})
    })

    // Use effect to check if the recipe can be fetched
    useEffect(()=>{
        // Defines the fetch recipe function
        const fetchRecipe:() => Promise<void> = async () => {
            try{
                // Fetches the response
                const response:AxiosResponse = await axios.get(`api/recipes/${id}`)

                // Checks if the status is 200 for authenticated
                if (response.status !== 200) {
                    // Redirects the user to the login page
                    navigate("/recipes")
                }

                setRecipeData(response.data)
            } catch (error) {
                // Logs the console
                console.log(error)

                // Redirects the user to the login page
                navigate("/recipes")
            }
        }

        // Calls the check user function
        fetchRecipe().then(():void => {})
    })

    return (
        <div className="flex h-screen">
            <Sidebar />
            <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12 overflow-hidden">
                <div className="w-full max-w-2xl h-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 overflow-y-auto">
                    <div className="mb-6">
                        <h1 className="font-bold text-2xl text-slate-900 tracking-tight">New Recipe</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Add a new recipe to your book.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}