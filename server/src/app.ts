import * as dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import crypto from "crypto"

const __filename:string = fileURLToPath(import.meta.url);
const __dirname:string = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

import express, { json, type Request, type Response, type Application } from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import routes from "./routes/index.js";

const app: Application = express();
const clientUrl: string = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({ credentials: true, origin: clientUrl }));
app.use(express.json());

// Loads the .env file from the same folder as this file
const conn_string: string = process.env.CONN_STRING ?? ""
let session_secret: string = process.env.SESSION_SECRET || ""

// Guards against a missing/misloaded .env so the error is obvious, not buried in a mongodb stack trace
if (!conn_string) {
    throw new Error("CONN_STRING is missing — check your .env file location and contents");
}

// Checks if there is not a session secret
if (!session_secret) {
    // Creates the session secret
    session_secret = crypto.randomBytes(64).toString('hex')
}

// Sets up the session store, must be registered BEFORE any routes that read/write req.session
app.use(session({
    secret: session_secret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: conn_string,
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

// Routes now come after session middleware is fully configured
app.use('/api', routes);

export default app;