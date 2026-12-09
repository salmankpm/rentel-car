const dns = require('dns');
const mongoose = require('mongoose');

const PUBLIC_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

const isLoopbackOnlyDns = () => {
  const servers = dns.getServers();
  return servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1');
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/kallingal_rentel_cars';

  if (mongoUri.startsWith('mongodb+srv://') && isLoopbackOnlyDns()) {
    dns.setServers(PUBLIC_DNS_SERVERS);
  }

  const attemptConnect = async () => {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  };

  try {
    await attemptConnect();
  } catch (error) {
    if (mongoUri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ENOTFOUND/i.test(error.message)) {
      try {
        dns.setServers(PUBLIC_DNS_SERVERS);
        await attemptConnect();
        return;
      } catch (retryError) {
        console.error(`MongoDB Connection Error: ${retryError.message}`);
        process.exit(1);
      }
    }

    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
