import express, { json, type Request, type Response } from 'express';
import { client } from "../config/db.js";
import crypto from "crypto"
import { objectIdSchema } from '../schemas/id.schema.js';
import { NewUserSchema } from '../schemas/newUserSchema.schema.js';

// Function to get all of the users
export const getAllUsers = async (req: Request, res: Response) => {
    try {
        // Stores the collection to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const users = database.collection("users")

        // Querys the database
        const allUsers = await users.find().toArray()

        // Returns a response with all of the users
        res.status(200).send({users: allUsers})
    } catch (error) {
        res.status(500).send({message: error})
    } finally {
        client.close()
    }
}

export const getUserById = async (req: Request, res: Response) => {
    try {
        // Parses the id
        const result = objectIdSchema.safeParse(req.params.id)
    
        // Checks if the result was successful
        if (!result.success) {
            res.status(500).send({message: result.error})
        } else {
            // Stores the collection to query
            const database = client.db("recipe_manager")
    
            // Stores the users collection
            const users = database.collection("users")
    
            // Querys the database for the user
            const foundUser = await users.findOne({_id: result.data})
            
            // Checks if the user was not found
            if (!foundUser) {
                return res.status(404).json({ message: "User not found" });
            }
    
            res.status(200).json({ user: foundUser });
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
}

export const addUser = async (req: Request, res: Response) => {
    try {
        // Parses the result
        const result = NewUserSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!result.success) {
            res.send({message: result.error})
        } else {
            // Stores the database to be used
            const database = client.db("recipe_manager")
    
            // Stores the users collection
            const users = database.collection("users")
    
            // Creates document for new user
            const now = new Date();
            const newUser = {
                ...result.data,
                createdAt: now,
                updatedAt: now,
            }
    
            // Creates the password hash
            const hash = crypto.createHash("sha256")
                .update(newUser.password)
                .digest("hex")
            
            // Adds the hash to the user
            newUser.password = hash

            // Removes the confirm password field
            delete newUser.confirmPassword
    
            // Inserts one user into
            const insertResult = await users.insertOne(newUser)
    
            // Sends a response
            res.status(201).json({ _id: insertResult.insertedId, ...newUser });
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
}

export const updateUser = async (req: Request, res: Response) => {
    try {
        // Parses the id and user information
        const idValidationResult = objectIdSchema.safeParse(req.params.id)
        const userValidationResult = NewUserSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!idValidationResult.success && !userValidationResult.success) {
            // Sends back the validation errors
            res.status(400).send({message: [idValidationResult.error, userValidationResult.error]})
        } else if (!idValidationResult.success) {
            // Sends back the validation errors
            res.status(400).send({message: idValidationResult.error})
        } else if (!userValidationResult.success) {
            // Sends back the validation errors
            res.status(400).send({message: userValidationResult.error})
        } else {
            // Stores the collection to query
            const database = client.db("recipe_manager")
    
            // Stores the users collection
            const users = database.collection("users")
    
            // Querys the database for the user
            const filter = {_id: idValidationResult.data}
    
            // Prepares the update document field
            const now = new Date();
            const updateDoc = {
                $set: {
                    email: userValidationResult.data.email,
                    displayName: userValidationResult.data.displayName,
                    passwordHash: userValidationResult.data.password,
                    updatedAt: now
                }
            }
    
            // Updates the user
            const result = await users.updateOne(filter, updateDoc)
    
            res.status(200).json({ user: result });
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
}

export const deleteUser = async (req:Request, res:Response) => {
    try {
        // Parses the id
        const result = objectIdSchema.safeParse(req.params.id)

        // Checks if the result was successful
        if (!result.success) {
            res.status(400).send({message: result.error})
        } else {
            // Stores the collection to query
            const database = client.db("recipe_manager")

            // Stores the users collection
            const users = database.collection("users")

            // Stores the query
            const query = {_id: result.data}

            // Deletes the data
            const deleteResult = await users.deleteOne(query)

            if (deleteResult.deletedCount === 1) {
                res.status(204).send({message: "User successfully deleted"})
            } else {
                res.send({message: "User not found"})
            }
        }
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    } finally {
        client.close()
    }
}