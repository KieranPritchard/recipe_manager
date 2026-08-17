import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import * as dotenv from "dotenv";
import { join } from 'path';

// Resolves __dirname manually since it's not available in ES module scope
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Loads the .env file from the same folder as this file
dotenv.config({ path: join(__dirname, '../../.env') });
const conn_string: string = process.env.CONN_STRING ?? ""

// Builds the mongo client
export const client = new MongoClient(conn_string, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})