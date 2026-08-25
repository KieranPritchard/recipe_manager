import { type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto";
import { objectIdSchema } from '../schemas/id.schema.js';
import { NewUserSchema } from '../schemas/newUserSchema.schema.js';
import { type UserDocument, type NewUser, type MessageResponse } from '../types/models.js';
import { type WithId } from 'mongodb';

// ---------------------------------------------------------------------------
// GET /api/users/
// ---------------------------------------------------------------------------

export const getAllUsers = async (
    _req: Request,
    res: Response<{ users: WithId<UserDocument>[] } | MessageResponse>
): Promise<void> => {
    try {
        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        // Query the database
        const allUsers = await users.find().toArray()

        res.status(200).json({ users: allUsers })
    } catch (error: unknown) {
        console.error('[getAllUsers] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// GET /api/users/:id
// ---------------------------------------------------------------------------

export const getUserById = async (
    req: Request<{ id: string }>,
    res: Response<{ user: WithId<UserDocument> } | MessageResponse>
): Promise<void> => {
    try {
        // Parses the id
        const result = objectIdSchema.safeParse(req.params.id)

        if (!result.success) {
            res.status(400).json({ message: "Invalid user ID format" })
            return
        }

        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        const foundUser = await users.findOne({ _id: result.data })

        if (!foundUser) {
            res.status(404).json({ message: "User not found" })
            return
        }

        res.status(200).json({ user: foundUser })
    } catch (error: unknown) {
        console.error('[getUserById] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// POST /api/users/
// ---------------------------------------------------------------------------

export const addUser = async (
    req: Request,
    res: Response<Omit<UserDocument, 'passwordHash'> | MessageResponse>
): Promise<void> => {
    try {
        const result = NewUserSchema.safeParse(req.body)

        if (!result.success) {
            res.status(400).json({ message: result.error.issues[0]?.message ?? "Invalid request body" })
            return
        }

        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        // Create document for new user
        const now = new Date();
        const newUser: NewUser & { createdAt: Date; updatedAt: Date } = {
            ...result.data,
            createdAt: now,
            updatedAt: now,
        }

        // Hash the plain-text password with SHA-256
        const hash = crypto.createHash("sha256")
            .update(newUser.password)
            .digest("hex")

        // Store hash under passwordHash and remove plain-text password fields
        const { password: _pw, confirmPassword: _cp, ...userWithoutPassword } = newUser
        const userToInsert: Omit<UserDocument, '_id'> = { ...userWithoutPassword, passwordHash: hash }

        const insertResult = await users.insertOne(userToInsert as UserDocument)

        res.status(201).json({ _id: insertResult.insertedId, ...userWithoutPassword })
    } catch (error: unknown) {
        console.error('[addUser] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// PUT /api/users/:id
// ---------------------------------------------------------------------------

export const updateUser = async (
    req: Request<{ id: string }>,
    res: Response<{ user: object } | MessageResponse>
): Promise<void> => {
    try {
        const idValidationResult = objectIdSchema.safeParse(req.params.id)
        const userValidationResult = NewUserSchema.safeParse(req.body)

        if (!idValidationResult.success || !userValidationResult.success) {
            const messages: string[] = [
                ...(!idValidationResult.success ? ["Invalid user ID format"] : []),
                ...(!userValidationResult.success
                    ? userValidationResult.error.issues.map(i => i.message)
                    : [])
            ]
            res.status(400).json({ message: messages.join('; ') })
            return
        }

        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        const filter = { _id: idValidationResult.data }

        // Hash the new password
        const newHash = crypto.createHash("sha256")
            .update(userValidationResult.data.password)
            .digest("hex")

        const now = new Date();
        const updateDoc = {
            $set: {
                email: userValidationResult.data.email,
                displayName: userValidationResult.data.displayName,
                passwordHash: newHash,
                updatedAt: now,
            }
        }

        const result = await users.updateOne(filter, updateDoc)

        res.status(200).json({ user: result })
    } catch (error: unknown) {
        console.error('[updateUser] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// DELETE /api/users/:id
// ---------------------------------------------------------------------------

export const deleteUser = async (
    req: Request<{ id: string }>,
    res: Response<MessageResponse>
): Promise<void> => {
    try {
        const result = objectIdSchema.safeParse(req.params.id)

        if (!result.success) {
            res.status(400).json({ message: "Invalid user ID format" })
            return
        }

        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        const query = { _id: result.data }
        const deleteResult = await users.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.status(200).json({ message: "User successfully deleted" })
        } else {
            res.status(404).json({ message: "User not found" })
        }
    } catch (error: unknown) {
        console.error('[deleteUser] error:', error)
        res.status(500).json({ message: error instanceof Error ? error.message : String(error) })
    }
}