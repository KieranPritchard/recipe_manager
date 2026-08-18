import LoginForm from "../components/login/LoginForm";
import { FormProvider } from "../context/FormContext";
import * as z from "zod"
import { passwordSchema } from "../schemas/password.schema";

// Defines the schema to be used for logging in
const loginSchema = z.object({
    email: z.email(),
    password: passwordSchema
})

export default function Login() {
    return (
        <main>
            <div>
                <FormProvider schema={loginSchema} initialValues={{email: "", password: ""}}>
                    <LoginForm />
                </FormProvider>
            </div>
        </main>
    )
}