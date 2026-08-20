import { Sidebar } from "../components/ui/Sidebar";
import { RecipeForm } from "../components/forms/RecipeForm";

export default function NewRecipe() {
    return (
        <div className="flex h-screen">
            <Sidebar />
            <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12 overflow-hidden">
                <div className="w-full max-w-2xl h-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 overflow-y-auto">
                    <h1 className="text-2xl font-bold m-0 text-slate-800 mb-4">New Recipe</h1>
                    <RecipeForm />
                </div>
            </main>
        </div>
    );
}