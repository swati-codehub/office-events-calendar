
import dns from "node:dns";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);

if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in .env file");
}

const client = new MongoClient(process.env.MONGO_URI);

let db;

export async function connectDB() {
    try {
        if (db) {
            return db;
        }

        await client.connect();

        db = client.db("office_events");

        console.log("MongoDB connected successfully!");

        return db;

    } catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
}

export async function closeDB() {
    try {
        await client.close();
        db = null;

        console.log("MongoDB connection closed successfully!");

    } catch (error) {
        console.error("MongoDB disconnection failed:", error);
        throw error;
    }
}
