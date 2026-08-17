import express, { json, type Request, type Response } from 'express';
import { client } from "../../config/db.js";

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