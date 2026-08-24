import {type NavigateFunction, useNavigate, useParams} from "react-router-dom";
import {useEffect} from "react";
import axios, {type AxiosResponse} from "axios";
import {Sidebar} from "../components/ui/Sidebar";
import {EditRecipeForm} from "../components/forms/EditRecipeForm";

export default function EditRecipe() {
    // Brings in the navigation function
    const navigate: NavigateFunction = useNavigate();

    // Stores the parameters
    const {id} = useParams();

    // Use effect to check if the user is logged in based on backend
    useEffect((): void => {
        const checkUser: () => Promise<void> = async (): Promise<void> => {
            try {
                const response: AxiosResponse = await axios.get("/api/auth")

                if (response.status !== 200) {
                    navigate("/login")
                }
            } catch (error) {
                console.log(error)
                navigate("/login")
            }
        }

        checkUser().then((): void => {})
    }, [navigate])

    return (
        <div className="flex h-screen">
            <Sidebar/>
            <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12 overflow-hidden">
                <div className="w-full max-w-2xl h-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 overflow-y-auto">
                    <div className="mb-6">
                        <h1 className="font-bold text-2xl text-slate-900 tracking-tight">Edit Recipe</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Update the details of this recipe.
                        </p>
                    </div>

                    {id && <EditRecipeForm id={id}/>}
                </div>
            </main>
        </div>
    );
}