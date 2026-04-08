const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Brand = require("../models/Brand");

dotenv.config();

const brands = [
  { name: "Dell", description: "Laptop doanh nghiep va da nang" },
  { name: "ASUS", description: "Gaming va creator" },
  { name: "Lenovo", description: "ThinkPad, Legion va IdeaPad" },
  { name: "Acer", description: "Da dang phan khuc" },
  { name: "HP", description: "Van phong va cao cap" },
  { name: "Apple", description: "MacBook cho sang tao va hoc tap" },
];

async function seedBrands() {
  await mongoose.connect(process.env.MONGO_URI);
  await Brand.deleteMany({});
  await Brand.insertMany(brands);
  console.log("Brand seeder completed");
  await mongoose.disconnect();
}

if (require.main === module) {
  seedBrands().catch((error) => {
    console.error("Brand seeder failed:", error);
    process.exit(1);
  });
}

module.exports = {
  brands,
  seedBrands,
};
