import { Sidebar } from "../components/ui/Sidebar";
import { RecipeForm } from "../components/forms/RecipeForm";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios, {type AxiosResponse} from "axios";
import React, { useEffect } from "react";

export default function NewRecipe():React.JSX.Element {
    // Brings in a navigate method
    const navigate:NavigateFunction = useNavigate()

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
                    <RecipeForm />
                </div>
            </main>
        </div>
    );
}