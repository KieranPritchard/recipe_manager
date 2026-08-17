import express, { json, type Request, type Response } from 'express';
import * as dotenv from "dotenv";
import session from 'express-session';
import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import {MongoStore} from "connect-mongo"
import * as z from 'zod';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import crypto from "crypto"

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

// Sets up the session store
app.use(session({
    secret: process.env.SESSION_SECRET ?? "",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.CONN_STRING ?? "",
        collectionName: 'sessions',
        ttl: 60 * 60 * 24,
    }), 
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // requires HTTPS
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}))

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
    // Defines the password schema
    const passwordSchema = z.string()
        .min(8, { message: "Password must be at least 8 characters long." })
        .max(20, { message: "Password cannot exceed 20 characters." })
        .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
        .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
        .regex(/[0-9]/, { message: "Password must contain at least one number." })
        .regex(/[!@#$%^&*]/, { message: "Password must contain at least one special character." });
    
    // Defines the schema to be used
    const NewUser = z.object({
        email: z.email().toLowerCase(),
        displayName: z.string().min(1),
        passwordHash: passwordSchema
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

        // Creates the password hash
        const hash = crypto.createHash("sha256")
            .update(newUser.passwordHash)
            .digest("hex")
        
        // Adds the hash to the user
        newUser.passwordHash = hash

        // Inserts one user into
        const insertResult = await users.insertOne(newUser)

        // Sends a response
        res.status(201).json({ _id: insertResult.insertedId, ...newUser });
    }
})

// Endpoint to get a user by id
app.put("/users/:id/", async (req:Request, res:Response) => {
    // Stores the schema for validating the user input
    const objectIdSchema = z
        .string()
        .refine(ObjectId.isValid, { message: 'Invalid ObjectId' })
        .transform((val) => new ObjectId(val));

    // Defines the schema for the updated user
    const user = z.object({
        email: z.email().toLowerCase(),
        displayName: z.string().min(1),
        passwordHash: z.string().min(1)
    })

    // Parses the id and user information
    const idValidationResult = objectIdSchema.safeParse(req.params.id)
    const userValidationResult = user.safeParse(req.body)

    // Checks if the result was successful
    if (!idValidationResult.success && !userValidationResult.success) {
        res.send({message: [idValidationResult.error, userValidationResult.error]})
    } else if (!idValidationResult.success) {
        res.send({message: idValidationResult.error})
    } else if (!userValidationResult.success) {
        res.send({message: userValidationResult.error})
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
                passwordHash: userValidationResult.data.passwordHash,
                updatedAt: now
            }
        }

        // Updates the user
        const result = await users.updateOne(filter, updateDoc)

        res.json({ user: result });
    }
})

app.delete("/users/:id/", async (req:Request, res:Response) => {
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

        // Stores the query
        const query = {_id: result.data}

        // Deletes the data
        const deleteResult = await users.deleteOne(query)

        if (deleteResult.deletedCount === 1) {
            res.send({message: "User successfully deleted"})
        } else {
            res.send({message: "User not found"})
        }
    }
})

// Endpoint to allow the user to sign into the app
app.post("/login/", async (req:Request, res:Response) => {
    // Defines the password schema
    const passwordSchema = z.string()
        .min(8, { message: "Password must be at least 8 characters long." })
        .max(20, { message: "Password cannot exceed 20 characters." })
        .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
        .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
        .regex(/[0-9]/, { message: "Password must contain at least one number." })
        .regex(/[!@#$%^&*]/, { message: "Password must contain at least one special character." });

    // Defines the schema for the updated user
    const user = z.object({
        email: z.email().toLowerCase(),
        passwordHash: passwordSchema
    })

    // Parses the id
    const result = user.safeParse(req.body)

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
})

app.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});