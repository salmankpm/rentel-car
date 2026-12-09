const dns = require('dns');
const mongoose = require('mongoose');

const PUBLIC_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

const isLoopbackOnlyDns = () => {
  const servers = dns.getServers();
  return servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1');
};

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/kallingal_rentel_cars';

  if (mongoUri.startsWith('mongodb+srv://') && isLoopbackOnlyDns()) {
    dns.setServers(PUBLIC_DNS_SERVERS);
  }

  const attemptConnect = async () => {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  };

  cachedPromise = (async () => {
    try {
      return await attemptConnect();
    } catch (error) {
      if (mongoUri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ENOTFOUND/i.test(error.message)) {
        try {
          dns.setServers(PUBLIC_DNS_SERVERS);
          return await attemptConnect();
        } catch (retryError) {
          cachedPromise = null;
          console.error(`MongoDB Connection Error: ${retryError.message}`);
          if (!process.env.VERCEL) {
            process.exit(1);
          }
          throw retryError;
        }
      }

      cachedPromise = null;
      console.error(`MongoDB Connection Error: ${error.message}`);
      if (!process.env.VERCEL) {
        process.exit(1);
      }
      throw error;
    }
  })();

  return cachedPromise;
};

module.exports = connectDB;
