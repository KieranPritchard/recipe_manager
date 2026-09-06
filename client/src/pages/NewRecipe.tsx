import { Sidebar } from "../components/ui/Sidebar";
import { RecipeForm } from "../components/forms/RecipeForm";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios from "axios";
import React, { useEffect } from "react";

export default function NewRecipe():React.JSX.Element {
    // Brings in a navigate method
    const navigate:NavigateFunction = useNavigate()

    // Use effect to check if the user is logged in based on backend
    useEffect((): void => {
        const checkUser:()=>Promise<void> = async (): Promise<void> => {
            try {
                // A successful call (200 OK or 304 Not Modified) passes straight through
                await axios.get("/api/auth", { withCredentials: true });
            } catch (error) {
                // Unauthenticated (401/403) or network failure lands here
                console.error("Authentication failed:", error);
                navigate("/login");
            }
        };

        checkUser().then(():void => {});
    }, [navigate]);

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
                    <RecipeForm
                        onSuccess={(data: unknown) => {
                            const recipe = data as { _id?: string } | undefined;
                            if (recipe?._id) {
                                navigate(`/recipes/${recipe._id}`);
                            } else {
                                navigate("/recipes");
                            }
                        }}
                    />
                </div>
            </main>
        </div>
    );
}