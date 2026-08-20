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
    }
}

export const getUserById = async (req: Request, res: Response) => {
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
        const users = database.collection("users")

        // Querys the database for the user
        const foundUser = await users.findOne({_id: result.data})
        
        // Checks if the user was not found
        if (!foundUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ user: foundUser });
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}

export const addUser = async (req: Request, res: Response) => {
    try {
        // Parses the result
        const result = NewUserSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!result.success) {
            return res.status(400).send({message: result.error})
        }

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
        
        // Stores hash under passwordHash and removes plain text password fields
        const { password: _pw, confirmPassword: _cp, ...userWithoutPassword } = newUser
        const userToInsert = { ...userWithoutPassword, passwordHash: hash }

        // Inserts one user into database
        const insertResult = await users.insertOne(userToInsert)

        // Sends a response
        res.status(201).json({ _id: insertResult.insertedId, ...userToInsert });
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}

export const updateUser = async (req: Request, res: Response) => {
    try {
        // Parses the id and user information
        const idValidationResult = objectIdSchema.safeParse(req.params.id)
        const userValidationResult = NewUserSchema.safeParse(req.body)
    
        // Checks if the result was successful
        if (!idValidationResult.success || !userValidationResult.success) {
            return res.status(400).send({
                message: [
                    ...(!idValidationResult.success ? [idValidationResult.error] : []),
                    ...(!userValidationResult.success ? [userValidationResult.error] : [])
                ]
            })
        }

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
    } catch (error) {
        // Sends an error result
        res.status(500).send({message: error})
    }
}

export const deleteUser = async (req:Request, res:Response) => {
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
        const users = database.collection("users")

        // Stores the query
        const query = {_id: result.data}

        // Deletes the data
        const deleteResult = await users.deleteOne(query)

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