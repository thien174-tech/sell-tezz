const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Category = require("../models/Category");

dotenv.config();

const categories = [
  { name: "Laptop", description: "Danh muc laptop tong hop" },
  { name: "Gaming", description: "Laptop choi game" },
  { name: "Văn phòng", description: "May cho hoc tap va van phong" },
  { name: "Creator", description: "May cho thiet ke va dung video" },
  { name: "Ultrabook", description: "May mong nhe, pin tot" },
];

async function seedCategories() {
  await mongoose.connect(process.env.MONGO_URI);
  await Category.deleteMany({});
  await Category.insertMany(categories);
  console.log("Category seeder completed");
  await mongoose.disconnect();
}

if (require.main === module) {
  seedCategories().catch((error) => {
    console.error("Category seeder failed:", error);
    process.exit(1);
  });
}

module.exports = {
  categories,
  seedCategories,
};
