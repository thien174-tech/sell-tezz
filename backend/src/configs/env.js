const dotenv = require("dotenv");

dotenv.config();

const env = {
  PORT: process.env.PORT || 5000,
  MONGO_URI:
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sell-tezz",
  JWT_SECRET: process.env.JWT_SECRET || "super_secret_key",
  NODE_ENV: process.env.NODE_ENV || "development",
};

module.exports = env;
