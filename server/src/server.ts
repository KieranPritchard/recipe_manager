// src/server.ts
import app from './app.js';
import { client} from './config/db.js';

const PORT = process.env.PORT || 5000;

async function start():Promise<void> {
    try {
        await client.connect()
        app.listen(PORT, ():void => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

start();