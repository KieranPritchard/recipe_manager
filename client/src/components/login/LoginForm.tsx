import { Link } from "react-router-dom";
import { useForm } from "../../context/FormContext";
import FormField from "../forms/FormField";

export default function LoginForm() {
    // Brings in the validation function from the context
    const { validateAll } = useForm();

    // Handler function for submitting the form
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Checks if the data is valid
        const { valid, data } = validateAll();
        if (valid) {
            try {
                const response = await fetch('/api/auth/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify(data)
                });
                const resData = await response.json();
                if (response.ok) {
                    console.log('Login successful:', resData);
                } else {
                    console.error('Login failed:', resData.message);
                }
            } catch (err) {
                console.error('Network error:', err);
            }
        }
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {/* Header showing what the page is about */}
            <div className="mb-6">
                <h3 className="font-bold text-2xl text-slate-900 tracking-tight">Sign In</h3>
                <p className="text-sm text-slate-500 mt-1">
                    Enter your credentials to access your account.
                </p>
            </div>

            {/* Form details */}
            <div className="space-y-3">
                <FormField name="email" label="Email Address" type="email" />
                
                <div>
                    <FormField name="password" label="Password" type="password" />
                    <div className="flex justify-end -mt-2">
                        <Link
                            to="#forgot-password" 
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>
                </div>
            </div>

            {/* Button to allow for the user to submit the data */}
            <button 
                type="submit" 
                className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium py-2.5 px-4 rounded-lg shadow-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
            >
                Login
            </button>

            {/* Allows the user to go and create an account */}
            <p className="text-center text-sm text-slate-600 pt-3 border-t border-slate-100">
                Don't have an account?{" "}
                <Link 
                    to="/signup" 
                    className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
                >
                    Create account
                </Link>
            </p>
        </form>
    );
}