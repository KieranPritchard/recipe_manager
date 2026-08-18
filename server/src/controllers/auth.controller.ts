import express, { json, type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto"
import { objectIdSchema } from '../schemas/id.schema.js';
import { NewUserSchema } from '../schemas/newUserSchema.schema.js';

export const loginUser = async (req: Request, res: Response) => {
    try {
        // Parses the request body
        const result = NewUserSchema.safeParse(req.body)
    
        // Checks if validation was successful
        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

        // Stores the database to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const users = database.collection("users")

        // Queries the database for the user by email
        const foundUser = await users.findOne({email: result.data.email})
    
        // Checks if user was found
        if (!foundUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Creates the hash to verify the user
        const verifier = crypto.createHash("sha256")
        
        // Adds the password to the hash
        verifier.update(result.data.password)

        // Gets the hash digest
        const actualHash = verifier.digest("hex")

        // Securely compare the hashes
        if (foundUser.passwordHash && crypto.timingSafeEqual(Buffer.from(actualHash), Buffer.from(foundUser.passwordHash))) {
            // Sets the session data
            req.session.userId = foundUser._id.toString()
            req.session.username = foundUser.displayName
            return res.status(200).json({ message: "Login successful", user: { id: foundUser._id, displayName: foundUser.displayName, email: foundUser.email } })
        } else {
            return res.status(401).json({ message: "Username/password do not match." });
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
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
        res.status(500).send({message: error})
    }
}