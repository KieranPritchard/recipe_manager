import React, {useEffect, useState} from "react";
import {type NavigateFunction, useNavigate} from "react-router-dom";
import axios, {type AxiosResponse} from "axios";
import {Plus, Trash2} from "lucide-react";
import {Sidebar} from "../components/ui/Sidebar";
import {FormProvider, useForm} from "../context/FormContext";
import {z} from "zod";
import {Modal} from "../components/ui/Modal";
import FormField from "../components/forms/FormField";

// Stores the schema for the add item form
const itemSchema = z.object({
    item: z.string().min(1)
})

// Shape of a list item as returned by the API
interface ListItem {
    _id: string;
    userId: string;
    item: string;
}

export default function List():React.JSX.Element {
    // Handles state for the modal
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Stores the fetched list items
    const [listItems, setListItems] = useState<ListItem[]>([])

    // Brings in the validation function from the context
    const { validateAll } = useForm();

    // Brings in a navigation method
    const navigate:NavigateFunction = useNavigate();

    // Use effect to check if the user is logged in based on backend.
    useEffect((): void => {
        // Defines the check user function
        const checkUser:() => Promise<void> = async (): Promise<void> => {
            try {
                // Added leading slash for absolute route targeting
                const response: AxiosResponse = await axios.get("/api/auth");

                if (response.status < 200 || response.status >= 300) {
                    console.log(response.data);
                } else {
                    navigate("/login");
                }
            } catch (error) {
                console.error("Authentication failed:", error);
                navigate("/login");
            }
        };

        checkUser().then(():void => {});
    }, [navigate]);

    // Pulled out so both the initial load and post-add/delete refresh
    // can call the same fetch
    const fetchListItems = async (): Promise<void> => {
        try {
            const response: AxiosResponse = await axios.get("/api/list", { withCredentials: true })

            if (response.status !== 200) {
                return
            }

            setListItems(response.data.recipes ?? [])
        } catch (error) {
            console.log(error)
        }
    }

    // Use effect to load in the list items from the database
    useEffect(():void => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchListItems().then(():void => {})
    }, [])

    // Handler function for submitting the add-item form
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const { valid, data } = validateAll();
        if (valid) {
            try {
                const response:AxiosResponse = await axios.post('/api/list', data, {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true
                });

                console.log('Item added:', response.data);

                // Closes the modal and refreshes the list — we're
                // already on this page, so no navigate needed
                setIsOpen(false);
                await fetchListItems();
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    console.error('Failed to add item:', error.response?.data?.message ?? error.message);
                } else {
                    console.error('Unexpected error:', error);
                }
            }
        }
    };

    // Handler function for deleting an item
    const handleDelete = async (id: string): Promise<void> => {
        try {
            const response: AxiosResponse = await axios.delete(`/api/list/${id}`, { withCredentials: true })

            if (response.status !== 200) {
                return
            }

            // Removes it from local state rather than refetching everything
            setListItems(prev => prev.filter(listItem => listItem._id !== id))
        } catch (error) {
            console.log(error)
        }
    }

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

                    <div className="grid grid-cols-1 md:grid-cols-3 mt-3 gap-2 w-full">
                        {listItems.map(listItem => (
                            <div
                                key={listItem._id}
                                className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200/80"
                            >
                                <span className="text-sm font-medium text-slate-800">{listItem.item}</span>
                                <button
                                    onClick={() => handleDelete(listItem._id)}
                                    className="text-slate-400 hover:text-red-500 transition-colors duration-150 p-1"
                                    aria-label={`Delete ${listItem.item}`}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <FormProvider schema={itemSchema} initialValues={{ item: "" }}>
                        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={"Add New Item"}>
                            <form onSubmit={onSubmit} className="space-y-4">
                                <div className="space-y-3">
                                    <FormField name="item" label="Item" type="text" />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors duration-150"
                                >
                                    Add item
                                </button>
                            </form>
                        </Modal>
                    </FormProvider>
                </main>
            </div>
        </>
    )
}