import * as z from "zod"
import { passwordSchema } from "./password.schema.js"

// Defines the schema to be used
export const NewUserSchema = z.object({
    email: z.email(),
    displayName: z.string().min(1),
    password: passwordSchema,
    confirmPassword: passwordSchema.optional()
}).refine(data => !data.confirmPassword || data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
})