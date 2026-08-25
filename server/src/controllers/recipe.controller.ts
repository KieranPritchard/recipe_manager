import { type Request, type Response } from 'express';
import { client } from "../config/db.js";
import { recipeSchema } from '../schemas/recipe.schema.js';
import { objectIdSchema } from '../schemas/id.schema.js';
import { type Recipe, type RecipeDocument, type MessageResponse } from '../types/models.js';
import { type WithId } from 'mongodb';

// ---------------------------------------------------------------------------
// GET /api/recipes/
// ---------------------------------------------------------------------------

export const getRecipes = async (
    _req: Request,
    res: Response<{ recipes: WithId<RecipeDocument>[] } | MessageResponse>
): Promise<void> => {
    try {
        const database = client.db("recipe_manager")
        const recipes = database.collection<RecipeDocument>("recipes")

        const allRecipes = await recipes.find().toArray()

        res.status(200).json({ recipes: allRecipes })
    } catch (error: unknown) {
        console.error('[getRecipes] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// GET /api/recipes/:id
// ---------------------------------------------------------------------------

export const getRecipeById = async (
    req: Request<{ id: string }>,
    res: Response<WithId<RecipeDocument> | MessageResponse>
): Promise<void> => {
    try {
        const result = objectIdSchema.safeParse(req.params.id);

        if (!result.success) {
            res.status(400).json({
                message: "Invalid recipe ID format",
            });
            return
        }

        const database = client.db("recipe_manager");
        const recipes = database.collection<RecipeDocument>("recipes");

        const foundRecipe = await recipes.findOne({ _id: result.data });

        if (!foundRecipe) {
            res.status(404).json({ message: "Recipe not found" });
            return
        }

        // Returns recipe object directly to match frontend setRecipe(response.data)
        res.status(200).json(foundRecipe);
    } catch (error: unknown) {
        console.error('[getRecipeById] error:', error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ---------------------------------------------------------------------------
// POST /api/recipes/
// ---------------------------------------------------------------------------

export const addRecipe = async (
    req: Request,
    res: Response<WithId<Recipe> | MessageResponse>
): Promise<void> => {
    try {
        // userId isn't sent by the client — it comes from the session
        if (!req.session.userId) {
            res.status(401).json({ message: "Not logged in" })
            return
        }

        const result = recipeSchema.safeParse({
            ...req.body,
            userId: req.session.userId
        })

        if (!result.success) {
            res.status(400).json({ message: result.error.issues[0]?.message ?? "Invalid request body" })
            return
        }

        const database = client.db("recipe_manager")
        const recipes = database.collection<RecipeDocument>("recipes")

        const newRecipe: Recipe = { ...result.data }
        const insertResult = await recipes.insertOne(newRecipe as RecipeDocument)

        res.status(201).json({ _id: insertResult.insertedId, ...newRecipe });
    } catch (error: unknown) {
        console.error('[addRecipe] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// PUT /api/recipes/:id
// ---------------------------------------------------------------------------

export const updateRecipe = async (
    req: Request<{ id: string }>,
    res: Response<{ recipe: object } | MessageResponse>
): Promise<void> => {
    try {
        const idValidationResult = objectIdSchema.safeParse(req.params.id)

        // userId comes from the session, not the client — same as create
        const recipeValidationResult = recipeSchema.safeParse({
            ...req.body,
            userId: req.session.userId
        })

        if (!idValidationResult.success || !recipeValidationResult.success) {
            const messages: string[] = [
                ...(!idValidationResult.success ? ["Invalid recipe ID format"] : []),
                ...(!recipeValidationResult.success
                    ? recipeValidationResult.error.issues.map(i => i.message)
                    : [])
            ]
            res.status(400).json({ message: messages.join('; ') })
            return
        }

        const database = client.db("recipe_manager")
        const recipes = database.collection<RecipeDocument>("recipes")
        const filter = { _id: idValidationResult.data }

        const { name, userId, metadata, ingredients, nutrition, method } = recipeValidationResult.data

        const updateDoc = {
            $set: { name, userId, metadata, ingredients, nutrition, method }
        }

        const result = await recipes.updateOne(filter, updateDoc)

        res.status(200).json({ recipe: result });
    } catch (error: unknown) {
        console.error('[updateRecipe] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// DELETE /api/recipes/:id
// ---------------------------------------------------------------------------

export const deleteRecipe = async (
    req: Request<{ id: string }>,
    res: Response<MessageResponse>
): Promise<void> => {
    try {
        const result = objectIdSchema.safeParse(req.params.id)

        if (!result.success) {
            res.status(400).json({ message: "Invalid recipe ID format" })
            return
        }

        const database = client.db("recipe_manager")
        const recipes = database.collection<RecipeDocument>("recipes")

        const query = { _id: result.data }
        const deleteResult = await recipes.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.status(200).json({ message: "Recipe successfully deleted" })
        } else {
            res.status(404).json({ message: "Recipe not found" })
        }
    } catch (error: unknown) {
        console.error('[deleteRecipe] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}