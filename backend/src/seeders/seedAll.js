const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Brand = require("../models/Brand");
const Category = require("../models/Category");
const Product = require("../models/Product");
const { users } = require("./userSeeder");
const { brands } = require("./brandSeeder");
const { categories } = require("./categorySeeder");
const { products } = require("./productSeeder");

dotenv.config();

async function seedAll() {
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    User.deleteMany({}),
    Brand.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
  ]);

  for (const user of users) {
    await User.create(user);
  }
  await Brand.insertMany(brands);
  await Category.insertMany(categories);
  await Product.insertMany(products);

  console.log("Seeded users, brands, categories, and products successfully");
  console.log("Admin login: admin@selltezz.com / Admin@123");
  console.log("User login: user@selltezz.com / User@123");
  await mongoose.disconnect();
}

if (require.main === module) {
  seedAll().catch((error) => {
    console.error("Seed all failed:", error);
    process.exit(1);
  });
}

module.exports = { seedAll };
