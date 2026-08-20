import * as z from "zod"
import { passwordSchema } from "./password.schema.js"

// Defines the schema to be used for login
export const LoginSchema = z.object({
    email: z.email(),
    password: passwordSchema,
})
