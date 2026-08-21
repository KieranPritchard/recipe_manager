import { Plus } from "lucide-react";
import { Sidebar } from "../components/ui/Sidebar";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import React, { useEffect } from "react";
import axios, {type AxiosResponse} from "axios";

export default function Recipes():React.JSX.Element {
    // Brings in a navigation method
    const navigate:NavigateFunction = useNavigate();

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
                // Logs the error to the console
                console.log(error)
                // Redirects the user to the login page
                navigate("/login")
            }
        }

        // Calls the check user function
        checkUser().then(():void => {})
    })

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
            </main>
        </div>
    );
}