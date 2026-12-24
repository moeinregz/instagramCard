import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  // Do not throw at module import time; build should still work without deployment secrets.
  console.warn("MONGODB_URI is not configured.");
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | undefined;

export async function getDb(): Promise<Db> {
  const connectionString = process.env.MONGODB_URI;
  if (!connectionString) throw new Error("MONGODB_URI is missing. Add it in Vercel Environment Variables.");
  const client = global._mongoClientPromise
    ? undefined
    : new MongoClient(connectionString, { maxPoolSize: 10 });
  if (!global._mongoClientPromise && client) {
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
  const connected = await clientPromise!;
  const db = connected.db(process.env.MONGODB_DB || "insta_cards");
  await Promise.all([
    db.collection("cards").createIndex({ code: 1 }, { unique: true }),
    db.collection("cards").createIndex({ activationCodeHash: 1 }),
    db.collection("cards").createIndex({ status: 1 }),
    db.collection("scans").createIndex({ cardCode: 1, scannedAt: -1 })
  ]);
  return db;
}
