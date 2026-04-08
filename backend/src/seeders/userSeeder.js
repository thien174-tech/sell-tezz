const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");

dotenv.config();

const users = [
  {
    name: "Admin SELL-TEZZ",
    email: "admin@selltezz.com",
    password: "Admin@123",
    role: "admin",
    phone: "0900000001",
    address: "Ho Chi Minh City",
  },
  {
    name: "User Test SELL-TEZZ",
    email: "user@selltezz.com",
    password: "User@123",
    role: "user",
    phone: "0900000002",
    address: "Ho Chi Minh City",
  },
];

async function seedUsers() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});

  for (const user of users) {
    await User.create(user);
  }

  console.log("User seeder completed");
  console.log("Admin login: admin@selltezz.com / Admin@123");
  console.log("User login: user@selltezz.com / User@123");
  await mongoose.disconnect();
}

if (require.main === module) {
  seedUsers().catch((error) => {
    console.error("User seeder failed:", error);
    process.exit(1);
  });
}

module.exports = {
  users,
  seedUsers,
};
