import express, { json, type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto"
import { objectIdSchema } from '../schemas/id.schema.js';
import { NewUserSchema } from '../schemas/newUserSchema.schema.js';

export const loginUser = async (req: Request, res: Response) => {
    try {
        // Parses the id
        const result = NewUserSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!result.success) {
            res.send({message: result.error})
        } else {
            // Stores the collection to query
            const database = client.db("recipe_manager")
    
            // Stores the users collection
            const users = database.collection("users")
    
            // Querys the database for the user
            const foundUser = await users.findOne({email: result.data})
    
            if (!foundUser) {
                return res.status(404).json({ message: "User not found" });
            }
    
            // Creates the hash to verify the user
            const verifier = crypto.createHash("sha256")
            
            // Adds the password to the hash
            verifier.update(result.data.passwordHash)
    
            // Gets the hash digest
            const actualHash = verifier.digest("hex")
    
            // Securely compare the hashes
            if (crypto.timingSafeEqual(Buffer.from(actualHash), Buffer.from(foundUser.passwordHash))) {
                // Sets the session data
                req.session.userId = foundUser._id.toString()
                req.session.username = foundUser.displayName
    
            } else {
                return res.status(404).json({ message: "Username/password do not match." });
            }
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
}

export const authenticateUser = async (req: Request, res:Response) => {
    try {
        
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
}