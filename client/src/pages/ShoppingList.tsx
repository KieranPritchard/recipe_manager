import React, {useEffect, useState} from "react";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios, {type AxiosResponse} from "axios";
import {Plus} from "lucide-react";
import {Sidebar} from "../components/ui/Sidebar";
import {FormProvider, useForm} from "../context/FormContext";
import {z} from "zod";
import {Modal} from "../components/ui/Modal";
import FormField from "../components/forms/FormField";

// Stores the schema for the add item form
const itemSchema = z.object({
    item: z.string().min(1)
})

export default function List():React.JSX.Element {
    // Handles state for the modal
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Brings in the validation function from the context
    const { validateAll } = useForm();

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
                // Console logs the error
                console.log(error)

                // Redirects the user to the login page
                navigate("/login")
            }
        }

        // Calls the check user function
        checkUser().then(():void => {})
    })

    // Handler function for submitting the form
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Checks if the data is valid
        const { valid, data } = validateAll();
        if (valid) {
            try {
                // Sends a post request with the login data
                const response:AxiosResponse = await axios.post('/api/list/', data, {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true
                });
                // Logs the login as successful
                console.log('Login successful:', response.data);

                // Navigates to recipes
                navigate("/list");
            } catch (error) {
                // Checks and displays the correct errors
                if (axios.isAxiosError(error)) {
                    console.error('Login failed:', error.response?.data?.message ?? error.message);
                } else {
                    console.error('Unexpected error:', error);
                }
            }
        }
    };

    return (
        <>
            <div className="flex min-h-screen">
                <Sidebar />
                <main className="flex-1 flex flex-col items-center bg-slate-50 px-4 py-12">
                    <div className="flex justify-between w-full bg-white p-8 rounded-xl shadow-sm border border-slate-200/80 gap-2">
                        <h1 className="text-2xl font-bold m-0 text-slate-800">Shopping List</h1>
                        <div>
                            <button
                                className="flex gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                                onClick={() => setIsOpen(true)}
                            >
                                <Plus />Add Item
                            </button>
                        </div>
                    </div>

                    <FormProvider schema={itemSchema} initialValues={{item: ""}}>
                        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={"Add New Item"}>
                            <form onSubmit={onSubmit} className="space-y-4">
                                {/* Form details */}
                                <div className="space-y-3">
                                    <FormField name="item" label="Item" type="text" />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium py-2.5 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
                                >
                                    Add Item
                                </button>
                            </form>
                        </Modal>
                    </FormProvider>
                </main>
            </div>
        </>
    )
}