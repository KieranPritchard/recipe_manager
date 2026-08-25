import * as z from "zod"
import { passwordSchema } from "./password.schema.js"

// Schema for resetting a password — requires the user's email
// and their new password (with confirmation)
export const ResetPasswordSchema = z.object({
    email: z.email(),
    password: passwordSchema,
    confirmPassword: passwordSchema
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
})
