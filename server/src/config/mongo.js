const dns = require('dns');
const mongoose = require('mongoose');
const { MongoClient } = require('mongodb');
require('dotenv').config();

// Some local routers break Node SRV lookups for mongodb+srv://
dns.setServers(['8.8.8.8', '1.1.1.1']);

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'dluxe';

let nativeClient;
let nativeDb;

async function connectMongo() {
  if (!uri) {
    throw new Error('MONGODB_URI is required');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName, family: 4 });

  nativeClient = new MongoClient(uri, { family: 4 });
  await nativeClient.connect();
  nativeDb = nativeClient.db(dbName);

  console.log(`MongoDB connected (${dbName})`);
  return { client: nativeClient, db: nativeDb };
}

function getNativeDb() {
  if (!nativeDb) throw new Error('MongoDB not initialized');
  return nativeDb;
}

function getNativeClient() {
  if (!nativeClient) throw new Error('MongoDB client not initialized');
  return nativeClient;
}

module.exports = {
  connectMongo,
  getNativeDb,
  getNativeClient,
  mongoose,
};
