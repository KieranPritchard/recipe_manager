import { FormProvider } from "../context/FormContext";
import * as z from "zod"
import { passwordSchema } from "../schemas/password.schema";
import SignUpForm from "../components/auth/signup/SignUpForm";

// Defines the schema to be used for logging in
const signUpSchema = z.object({
    email: z.email(),
    displayName: z.string().min(1),
    password: passwordSchema,
    confirmPassword: passwordSchema
}).refine(data => data.password === data.confirmPassword)

export default function SignUp() {
    return (
        <main className="min-h-screen flex flex-col justify-center items-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-slate-200/80">
                <FormProvider schema={signUpSchema} initialValues={{email: "", displayName: "", password: "", confirmPassword: ""}}>
                    <SignUpForm />
                </FormProvider>
            </div>
        </main>
    )
}