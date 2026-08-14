import express from 'express';
import * as dotenv from "dotenv";
import session from 'express-session';
import { MongoClient, ServerApiVersion } from 'mongodb';
import * as z from 'zod';

// App configuration settings
const app = express()
const port = 5000
dotenv.config({ path: __dirname+'/.env' });
const conn_string:any = process.env.CONN_STRING

// Builds the mongo client
const client = new MongoClient(conn_string, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})