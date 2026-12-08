import "dotenv/config";
import { MongoClient } from "mongodb";

let client = null;
let db = null;

export const connectDB = async () => {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME;

  if (!uri || !dbName) {
    throw new Error(
      "MONGODB_URI and DB_NAME are required"
    );
  }

  if (uri.includes("<") || uri.includes(">")) {
    throw new Error(
      "MongoDB URI contains unresolved placeholders"
    );
  }

  const connection = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  try {
    await connection.connect();

    const database = connection.db(dbName);

    await database.command({ ping: 1 });

    client = connection;
    db = database;

    console.log("MongoDB connected successfully");
    console.log(`Database: ${dbName}`);

    return db;
  } catch (error) {
    await connection.close().catch(() => {});

    throw error;
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db;
};

export const disconnectDB = async () => {
  if (client) {
    await client.close();

    client = null;
    db = null;

    console.log("MongoDB disconnected");
  }
};