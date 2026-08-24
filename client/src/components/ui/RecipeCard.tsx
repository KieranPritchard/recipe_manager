import { Link } from "react-router-dom";
import { Trash, Edit3Icon } from "lucide-react";
import {useNavigate} from "react-router-dom";
import {useState} from "react";
import {Modal} from "./Modal";
import axios, {type AxiosResponse} from "axios";

// Exports the recipe type
export interface Recipe {
    userId?: string;
    _id: string;
    name: string;
    metadata: {
        serves: number | string;
        difficulty: string;
        prep: number | string;
        cook: number | string;
    };
}

// Stores the props for the recipe cards
interface RecipeCardProps {
    recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
    // State for the modal
    const [isOpen, setIsOpen] = useState(false)

    // Sets up the navigation hook
    const navigate = useNavigate();

    // Function to handle the edits
    const handleEdit:()=>void = ():void => {
        // Redirects the user to the correct page
        navigate(`/edit-recipe/${recipe._id}`)
    }

    // Handler function to handle deletion of the recipe
    const handleDelete:()=>void = async ():Promise<void> => {
        try{
            // Sends a delete request to axios
            const response:AxiosResponse = await axios.delete(`/api/recipes/${recipe._id}`)

            // Checks for the correct status code
            // Checks if the status is 200 for authenticated
            if (response.status !== 200) {
                // Logs the error to the console
                console.log(response)
            }

            // Redirects the users
            navigate("/recipes")

            // Closes the modal
            setIsOpen(false)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error('Login failed:', error.response?.data?.message ?? error.message);
            } else {
                console.error('Unexpected error:', error);
            }

            // Closes the modal
            setIsOpen(false)
        }
    }

    return (
        <>
            {/* Renders the recipe card */}
            <div className="w-full bg-white p-5 rounded-xl shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow">
                <div className="mb-4">
                    <h3 className="font-bold text-xl text-slate-900 tracking-tight">
                        {recipe.name}
                    </h3>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <p className="text-sm text-slate-500">
                            Serves <span className="font-semibold text-slate-900">{recipe.metadata.serves}</span>
                        </p>
                        <p className="text-sm text-slate-500">
                            Difficulty <span className="font-semibold text-slate-900">{recipe.metadata.difficulty}</span>
                        </p>
                        <p className="text-sm text-slate-500">
                            Prep Time <span className="font-semibold text-slate-900">{recipe.metadata.prep}m</span>
                        </p>
                        <p className="text-sm text-slate-500">
                            Cook Time <span className="font-semibold text-slate-900">{recipe.metadata.cook}m</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4">
                    <Link
                        to={`/recipes/${recipe._id}`}
                        className="font-semibold text-sm text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
                    >
                        View Recipe
                    </Link>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={():void => handleEdit()}
                            type="button"
                            className="p-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            aria-label="Edit recipe"
                        >
                            <Edit3Icon className="w-4 h-4" />
                        </button>

                        <button
                            onClick={() => setIsOpen(true)}
                            type="button"
                            className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            aria-label="Delete recipe"
                        >
                            <Trash className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Stores the modal */}
            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={"Delete Recipe"}>
                <p className="my-2">
                    Do you want to delete this recipe
                </p>

                <div className="flex justify-between gap-2 pt-3 border-t border-slate-100">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-full p-2 border border-slate-500 text-slate-600 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleDelete}
                        className="w-full p-2 border border-rose-600 text-rose-900 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                        Delete
                    </button>
                </div>
            </Modal>
        </>
    );
}