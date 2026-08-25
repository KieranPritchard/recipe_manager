import { client } from "../config/db.js";
import { type Request, type Response } from 'express';
import { objectIdSchema } from "../schemas/id.schema.js";
import { z } from "zod";
import { type ListItemDocument, type MessageResponse } from '../types/models.js';
import { type WithId } from 'mongodb';

// ---------------------------------------------------------------------------
// Validation schema for list items (kept here as it is list-specific)
// ---------------------------------------------------------------------------

const itemSchema = z.object({
    name: z.string().min(1, { message: "Item name cannot be empty" }),
    userId: z.string().min(1),
})

type ListItemInput = z.infer<typeof itemSchema>;

// ---------------------------------------------------------------------------
// GET /api/list/
// ---------------------------------------------------------------------------

export const getList = async (
    _req: Request,
    res: Response<{ items: WithId<ListItemDocument>[] } | MessageResponse>
): Promise<void> => {
    try {
        const database = client.db("recipe_manager")
        const listItems = database.collection<ListItemDocument>("list")

        const allListItems = await listItems.find().toArray()

        res.status(200).json({ items: allListItems })
    } catch (error: unknown) {
        console.error('[getList] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// POST /api/list/
// ---------------------------------------------------------------------------

export const addListItem = async (
    req: Request,
    res: Response<WithId<ListItemInput> | MessageResponse>
): Promise<void> => {
    try {
        // Requires a logged-in user, same as addRecipe
        if (!req.session.userId) {
            res.status(401).json({ message: "Not logged in" })
            return
        }

        // Parses the result, with userId attached from the session
        const result = itemSchema.safeParse({
            ...req.body,
            userId: req.session.userId
        })

        if (!result.success) {
            res.status(400).json({ message: result.error.issues[0]?.message ?? "Invalid request body" })
            return
        }

        const database = client.db("recipe_manager")
        const listItems = database.collection<ListItemDocument>("list")

        const newItem: ListItemInput = { ...result.data }
        const insertResult = await listItems.insertOne(newItem as ListItemDocument)

        res.status(201).json({ _id: insertResult.insertedId, ...newItem });
    } catch (error: unknown) {
        console.error('[addListItem] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// DELETE /api/list/:id
// ---------------------------------------------------------------------------

export const deleteListItem = async (
    req: Request<{ id: string }>,
    res: Response<MessageResponse>
): Promise<void> => {
    try {
        const result = objectIdSchema.safeParse(req.params.id)

        if (!result.success) {
            res.status(400).json({ message: "Invalid item ID format" })
            return
        }

        const database = client.db("recipe_manager")
        const listItems = database.collection<ListItemDocument>("list")

        const query = { _id: result.data }
        const deleteResult = await listItems.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.status(200).json({ message: "Item successfully deleted" })
        } else {
            res.status(404).json({ message: "Item not found" })
        }
    } catch (error: unknown) {
        console.error('[deleteListItem] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}