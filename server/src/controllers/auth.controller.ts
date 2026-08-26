import { type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto";
import { LoginSchema } from '../schemas/loginSchema.schema.js';
import { ResetPasswordSchema } from '../schemas/resetPasswordSchema.schema.js';
import { type UserDocument, type MessageResponse } from '../types/models.js';

// ---------------------------------------------------------------------------
// POST /api/auth/
// ---------------------------------------------------------------------------

export const loginUser = async (req: Request, res: Response<{ message: string; user: Pick<UserDocument, '_id' | 'displayName' | 'email'> } | MessageResponse>): Promise<void> => {
    console.log('[loginUser] handler invoked, body:', req.body)
    try {
        // Parses the request body using the login schema (email + password only)
        const result = LoginSchema.safeParse(req.body)

        // Checks if validation was successful
        if (!result.success) {
            res.status(400).json({ message: "Invalid request body" })
            return
        }

        // Stores the database to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const users = database.collection<UserDocument>("users")

        // Queries the database for the user by email
        const foundUser = await users.findOne({ email: result.data.email })

        // Generic message used for both "no user" and "wrong password" to avoid
        // leaking which emails are registered (user enumeration)
        const invalidCredentials = (): void => {
            res.status(401).json({ message: "Invalid email or password" })
        }

        if (!foundUser) {
            invalidCredentials()
            return
        }

        // Creates the hash to verify the user
        const verifier = crypto.createHash("sha256")
        verifier.update(result.data.password)
        const actualHash = verifier.digest("hex")

        // The password field is stored as 'passwordHash' in the DB (hashed on signup via addUser)
        const storedHash = foundUser.passwordHash as string | undefined

        // timingSafeEqual throws if the two buffers aren't the same length,
        // so guard on length first instead of letting it fall into the catch block
        const actualBuf = Buffer.from(actualHash, "hex")
        const storedBuf = storedHash ? Buffer.from(storedHash, "hex") : null

        const isMatch =
            !!storedBuf &&
            storedBuf.length === actualBuf.length &&
            crypto.timingSafeEqual(actualBuf, storedBuf)

        if (!isMatch) {
            invalidCredentials()
            return
        }

        // Sets the session data
        req.session.userId = foundUser._id.toString()
        req.session.username = foundUser.displayName

        console.log('[loginUser] login successful for:', foundUser._id)

        res.status(200).json({
            message: "Login successful",
            user: { _id: foundUser._id, displayName: foundUser.displayName, email: foundUser.email }
        })
    } catch (error: unknown) {
        console.error('[loginUser] error:', error)
        res.set('Cache-Control', 'no-store');
        res.status(500).json({ message: "Something went wrong, please try again" })
    }
}

// ---------------------------------------------------------------------------
// GET /api/auth/
// ---------------------------------------------------------------------------

export const authenticateUser = async (req: Request, res: Response<{ authenticated: true; userId: string; username: string } | { authenticated: false; message: string }>): Promise<void> => {
    try {
        // Checks session authentication status
        if (req.session && req.session.userId && req.session.username) {
            res.status(200).json({ authenticated: true, userId: req.session.userId, username: req.session.username, });
        } else {
            res.status(401).json({ authenticated: false, message: "Not authenticated" });
        }
    } catch (error: unknown) {
        console.error('[authenticateUser] error:', error)
        res.status(500).json({ authenticated: false, message: error instanceof Error ? error.message : String(error) })
    }
}

// ---------------------------------------------------------------------------
// GET /api/auth/logout
// ---------------------------------------------------------------------------

export const logout = (req: Request, res: Response<MessageResponse>): void => {
    // Destroy the session in the store
    req.session.destroy((err: Error | null) => {
        if (err) {
            res.status(500).json({ message: 'Could not log out, please try again.' });
            return
        }

        // Clear the session cookie from the browser
        // Note: Default cookie name is 'connect.sid' unless customized in express-session config
        res.clearCookie('connect.sid');
        res.status(200).json({ message: 'Session variable cleared' });
    });
};

// ---------------------------------------------------------------------------
// POST /api/auth/reset-password
// ---------------------------------------------------------------------------

export const resetPassword = async (req: Request, res: Response<MessageResponse>): Promise<void> => {
    try {
        // Validates the incoming request body against the reset-password schema
        const result = ResetPasswordSchema.safeParse(req.body)

        if (!result.success) {
            res.status(400).json({ message: "Invalid request body" })
            return
        }

        const database = client.db("recipe_manager")
        const users = database.collection<UserDocument>("users")

        // Look up the user by email
        const foundUser = await users.findOne({ email: result.data.email })

        // Use a generic message to avoid leaking whether an email is registered
        if (!foundUser) {
            res.status(200).json({ message: "If that email is registered, your password has been updated." })
            return
        }

        // Hash the new password the same way signup does (SHA-256)
        const hasher = crypto.createHash("sha256")
        hasher.update(result.data.password)
        const newHash = hasher.digest("hex")

        // Update the stored password hash in the database
        await users.updateOne(
            { _id: foundUser._id },
            { $set: { passwordHash: newHash } }
        )

        console.log('[resetPassword] password updated for:', foundUser._id)

        res.status(200).json({ message: "Password successfully reset. You can now log in with your new password." })
    } catch (error: unknown) {
        console.error('[resetPassword] error:', error)
        res.status(500).json({ message: "Something went wrong, please try again." })
    }
}