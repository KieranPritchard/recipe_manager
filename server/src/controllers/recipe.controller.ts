import { type Request, type Response } from 'express';
import { client } from "../config/db.js";
import { recipeSchema } from '../schemas/recipe.schema.js';
import { objectIdSchema } from '../schemas/id.schema.js';

export const getRecipes = async (req:Request, res:Response) => {
    try{
        // Stores the database collection to query
        const database = client.db("recipe_manager")

        // Stores the recipes collection
        const recipes = database.collection("recipes")

        // Gets all of the recipes
        const allRecipes = await recipes.find().toArray()

        // Returns a response with all of the results
        res.status(200).send({recipes: allRecipes})
    } catch (error) {
        res.status(500).send({message: error})
    }
}

export const getRecipeById = async (req: Request, res: Response) => {
    try {
        // Parses the id with Zod schema
        const result = objectIdSchema.safeParse(req.params.id);

        if (!result.success) {
            return res.status(400).json({
                message: "Invalid recipe ID format",
                errors: result.error.flatten()
            });
        }

        const database = client.db("recipe_manager");
        const recipes = database.collection("recipes");

        // Queries the database for the recipe
        const foundRecipe = await recipes.findOne({ _id: result.data });

        if (!foundRecipe) {
            return res.status(404).json({ message: "Recipe not found" });
        }

        // Returns recipe object directly to match frontend setRecipe(response.data)
        return res.status(200).json(foundRecipe);
    } catch (error) {
        console.error("Error fetching recipe:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const addRecipe = async (req: Request, res: Response) => {
    try {
        // userId isn't sent by the client, it comes from the session
        if (!req.session.userId) {
            return res.status(401).send({message: "Not logged in"})
        }

        // Parses the result, with userId attached from the session
        const result = recipeSchema.safeParse({
            ...req.body,
            userId: req.session.userId
        })

        // Checks if the result was successful
        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

        // Stores the database to be used
        const database = client.db("recipe_manager")

        // Stores the users collection
        const recipes = database.collection("recipes")

        // Creates document for new recipe
        const newRecipe = {
            ...result.data,
        }

        // Inserts one user into database
        const insertResult = await recipes.insertOne(newRecipe)

        // Sends a response
        res.status(201).json({ _id: insertResult.insertedId, ...newRecipe });
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}

export const updateRecipe = async (req: Request, res: Response) => {
    try {
        // Parses the id and user information
        const idValidationResult = objectIdSchema.safeParse(req.params.id)
        const recipeValidationResult = recipeSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!idValidationResult.success || !recipeValidationResult.success) {
            return res.status(400).send({
                message: [
                    ...(!idValidationResult.success ? [idValidationResult.error] : []),
                    ...(!recipeValidationResult.success ? [recipeValidationResult.error] : [])
                ]
            })
        }

        // Stores the collection to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const recipes = database.collection("recipes")

        // Querys the database for the user
        const filter = {_id: idValidationResult.data}

        // Prepares the update document field
        const updateDoc = {
            $set: {
                name: recipeValidationResult.data.name,
                userId: recipeValidationResult.data.userId,
                metadata: recipeValidationResult.data.metadata,
                ingredients: recipeValidationResult.data.ingredients,
                nutrition: recipeValidationResult.data.nutrition,
                method: recipeValidationResult.data.method
            }
        }

        // Updates the recipe
        const result = await recipes.updateOne(filter, updateDoc)

        res.status(200).json({ recipe: result });
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}

export const deleteRecipe = async (req:Request, res:Response) => {
    try {
        // Parses the id
        const result = objectIdSchema.safeParse(req.params.id)

        // Checks if the result was successful
        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

        // Stores the collection to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const recipes = database.collection("recipes")

        // Stores the query
        const query = {_id: result.data}

        // Deletes the data
        const deleteResult = await recipes.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.status(200).send({message: "User successfully deleted"})
        } else {
            res.status(404).send({message: "User not found"})
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}