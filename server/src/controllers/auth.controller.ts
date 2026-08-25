import { type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto"
import { LoginSchema } from '../schemas/loginSchema.schema.js';

export const loginUser = async (req: Request, res: Response) => {
    console.log('[loginUser] handler invoked, body:', req.body)
    try {
        // Parses the request body using the login schema (email + password only)
        const result = LoginSchema.safeParse(req.body)

        // Checks if validation was successful
        if (!result.success) {
            return res.status(400).send({ message: "Invalid request body" })
        }

        // Stores the database to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const users = database.collection("users")

        // Queries the database for the user by email
        const foundUser = await users.findOne({ email: result.data.email })

        // Generic message used for both "no user" and "wrong password" to avoid
        // leaking which emails are registered (user enumeration)
        const invalidCredentials = () =>
            res.status(401).json({ message: "Invalid email or password" })

        if (!foundUser) {
            return invalidCredentials()
        }

        // Creates the hash to verify the user
        const verifier = crypto.createHash("sha256")
        verifier.update(result.data.password)
        const actualHash = verifier.digest("hex")

        // The password field is stored as 'password' in the DB (hashed on signup via addUser)
        const storedHash = (foundUser.passwordHash ?? foundUser.password) as string | undefined

        // timingSafeEqual throws if the two buffers aren't the same length,
        // so guard on length first instead of letting it fall into the catch block
        const actualBuf = Buffer.from(actualHash, "hex")
        const storedBuf = storedHash ? Buffer.from(storedHash, "hex") : null

        const isMatch =
            !!storedBuf &&
            storedBuf.length === actualBuf.length &&
            crypto.timingSafeEqual(actualBuf, storedBuf)

        if (!isMatch) {
            return invalidCredentials()
        }

        // Sets the session data
        req.session.userId = foundUser._id.toString()
        req.session.username = foundUser.displayName

        console.log('[loginUser] login successful for:', foundUser._id)

        return res.status(200).json({
            message: "Login successful",
            user: { id: foundUser._id, displayName: foundUser.displayName, email: foundUser.email }
        })
    } catch (error: any) {
        res.set('Cache-Control', 'no-store');
        res.status(500).send({ message: "Something went wrong, please try again" })
    }
}

export const authenticateUser = async (req: Request, res:Response) => {
    try {
        // Checks session authentication status
        if (req.session && req.session.userId) {
            res.status(200).json({ authenticated: true, userId: req.session.userId, username: req.session.username });
        } else {
            res.status(401).json({ authenticated: false, message: "Not authenticated" });
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({ message: error instanceof Error ? error.message : String(error) })
    }
}

export const logout = (req: Request, res: Response) => {
    // Destroy the session in the store
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Could not log out, please try again.' });
        }

        // Clear the session cookie from the browser
        // Note: Default cookie name is 'connect.sid' unless customized in express-session config
        res.clearCookie('connect.sid');

        return res.status(200).json({ message: 'Session variable cleared' });
    });
};