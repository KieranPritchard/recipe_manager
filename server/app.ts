import express, { json, type Request, type Response } from 'express';
import * as dotenv from "dotenv";
import session from 'express-session';
import { MongoClient, ServerApiVersion } from 'mongodb';
import * as z from 'zod';

// App configuration settings
const app = express()
const port = 5000
dotenv.config({ path: __dirname+'/.env' });
const conn_string:any = process.env.CONN_STRING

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
app.get("/", async (req:Request, res:Response) => {
    try {
        // Tries to connect to the database
        await client.connect()

        // Sends a response
        res.send({message: "Successfully connected"})
    } catch (error) {
        // Sends the response with an error
        res.send({message: error})
    } finally {
        // Closes the client
        client.close()
    }
})