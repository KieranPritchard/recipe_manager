import * as z from "zod"
import { passwordSchema } from "./password.schema.js"

// Defines the schema to be used
export const NewUserSchema = z.object({
    email: z.email().toLowerCase(),
    displayName: z.string().min(1),
    passwordHash: passwordSchema
})