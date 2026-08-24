import * as z from "zod"

// Defines the schema to be used for recipes
export const recipeSchema = z.object({
    name: z.string().min(1),
    userId: z.string().min(1),
    metadata: z.object({
        serves: z.number().min(1),
        prep: z.number().min(1),
        cook: z.number().min(1),
        difficulty: z.enum(["easy", "medium", "hard"])
    }),
    ingredients: z.array(z.object({"name": z.string(), "amount": z.number().min(1)})).nonempty(),
    nutrition: z.array(z.object({"name": z.string(), "amount": z.number().min(1)})).nonempty(),
    method: z.array(z.string().nonempty()).min(1)
})