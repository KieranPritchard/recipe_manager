import express, { json, type Request, type Response } from 'express';
import * as dotenv from "dotenv";
import session from 'express-session';
import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import * as z from 'zod';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Resolves __dirname manually since it's not available in ES module scope
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// App configuration settings
const app = express()
const port = 5050

// Loads the .env file from the same folder as this file
dotenv.config({ path: __dirname + '/.env' });
const conn_string: string = process.env.CONN_STRING ?? ""

// Guards against a missing/misloaded .env so the error is obvious, not buried in a mongodb stack trace
if (!conn_string) {
    throw new Error("CONN_STRING is missing — check your .env file location and contents");
}

// Defines the middle ware option
app.use(json())

// Builds the mongo client
const client = new MongoClient(conn_string, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})

// Defines the root url
app.get("/", async (req: Request, res: Response) => {
    try {
        // Tries to connect to the database
        await client.connect()

        // Sends a response
        res.send({ message: "Successfully connected" })
    } catch (error) {
        // Sends the response with an error
        res.send({ message: error })
    } finally {
        // Closes the client
        client.close()
    }
})

// Stores the get all users endpoint
app.get("/users", async (req: Request, res: Response) => {
    // Stores the collection to query
    const database = client.db("recipe_manager")

    // Stores the users collection
    const users = database.collection("users")

    // Querys the database
    const allUsers = await users.find().toArray()

    // Returns a response with all of the users
    res.send({users: allUsers})
})

// Endpoint to get a user by id
app.get("/users/:id/", async (req:Request, res:Response) => {
    // Stores the schema for validating the user input
    const objectIdSchema = z
        .string()
        .refine(ObjectId.isValid, { message: 'Invalid ObjectId' })
        .transform((val) => new ObjectId(val));

    // Parses the id
    const result = objectIdSchema.safeParse(req.params.id)

    // Checks if the result was successful
    if (!result.success) {
        res.send({message: result.error})
    } else {
        // Stores the collection to query
        const database = client.db("recipe_manager")

        // Stores the users collection
        const users = database.collection("users")

        // Querys the database for the user
        const foundUser = await users.findOne({_id: result.data})

        if (!foundUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user: foundUser });
    }
})

// Endpoint to add a user
app.post("/users/", async (req:Request, res:Response) => {
    // Defines the schema to be used
    const NewUser = z.object({
        email: z.email().toLowerCase(),
        displayName: z.string().min(1),
        passwordHash: z.string().min(1)
    })

    // Parses the result
    const result = NewUser.safeParse(req.body)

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

        // Inserts one user into
        const insertResult = await users.insertOne(newUser)

        // Sends a response
        res.status(201).json({ _id: insertResult.insertedId, ...newUser });
    }
})

app.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});