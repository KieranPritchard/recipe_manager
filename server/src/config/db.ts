import { MongoClient, ServerApiVersion } from 'mongodb';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import * as dotenv from 'dotenv';

// Resolve path for local development fallback
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Pre-load local .env file (dotenv won't overwrite variables already set by Docker)
dotenv.config({ path: join(__dirname, '../../.env') });

// Determine host: inside Docker network vs local machine
const host = process.env.MONGO_HOST ?? 'localhost';
const port = process.env.MONGO_PORT ?? '27017';
const user = process.env.MONGO_USER ?? 'user';
const pass = process.env.MONGO_PASS ?? 'pass';

// Prioritize full connection string, or dynamically construct from environment
const conn_string: string =
    process.env.CONN_STRING ??
    `mongodb://${user}:${pass}@${host}:${port}/?authSource=admin`;

export const client = new MongoClient(conn_string, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});