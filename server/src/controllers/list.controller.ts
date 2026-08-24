import {client} from "../config/db.js";
import { type Request, type Response } from 'express';
import { objectIdSchema } from "../schemas/id.schema.js";
import {z} from "zod";

const itemSchema = z.object({
    name: z.string().min(1),
    userId: z.string().min(1),
})

export const getList = async (req: Request, res: Response) => {
    try{
        // Stores the database collection to query
        const database = client.db("recipe_manager")

        // Stores the recipes collection
        const listItems = database.collection("list")

        // Gets all the recipes
        const allListItems = await listItems.find().toArray()

        // Returns a response with all the results
        res.status(200).send({recipes: allListItems})
    } catch (error) {
        res.status(500).send({message: error})
    }
}

export const addListItem = async (req: Request, res: Response) => {
    try {
        // Requires a logged-in user, same as addRecipe
        if (!req.session.userId) {
            return res.status(401).send({message: "Not logged in"})
        }

        // Parses the result, with userId attached from the session
        const result = itemSchema.safeParse({
            ...req.body,
            userId: req.session.userId
        })

        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

        const database = client.db("recipe_manager")
        const listItems = database.collection("list")

        const newItem = {
            ...result.data,
        }

        const insertResult = await listItems.insertOne(newItem)

        res.status(201).json({ _id: insertResult.insertedId, ...newItem });
    } catch (error) {
        res.status(500).send({message: error})
    }
}

export const deleteListItem = async (req: Request, res: Response) => {
    try {
        // Parses the id
        const result = objectIdSchema.safeParse(req.params.id)

        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

        const database = client.db("recipe_manager")
        const listItems = database.collection("list")

        const query = {_id: result.data}

        const deleteResult = await listItems.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.status(200).send({message: "Item successfully deleted"})
        } else {
            res.status(404).send({message: "Item not found"})
        }
    } catch (error) {
        res.status(500).send({message: error})
    }
}