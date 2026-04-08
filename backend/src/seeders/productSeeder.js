const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("../models/Product");

dotenv.config();

const products = [
  {
    name: "Dell XPS 13",
    brand: "Dell",
    category: "Ultrabook",
    price: 28990000,
    discountPrice: 26990000,
    ram: "16GB",
    cpu: "Intel Core Ultra 7",
    gpu: "Intel Arc",
    storage: "512GB SSD",
    screen: "13.4 inch FHD+",
    stock: 8,
    description: "Laptop mong nhe cho hoc tap, van phong va lap trinh.",
    featured: true,
    isActive: true,
  },
  {
    name: "ASUS TUF Gaming A15",
    brand: "ASUS",
    category: "Gaming",
    price: 25990000,
    discountPrice: 24990000,
    ram: "16GB",
    cpu: "AMD Ryzen 7",
    gpu: "RTX 4060",
    storage: "512GB SSD",
    screen: "15.6 inch 144Hz",
    stock: 12,
    description: "Laptop gaming can bang gia va hieu nang.",
    featured: true,
    isActive: true,
  },
  {
    name: "MacBook Air M2",
    brand: "Apple",
    category: "Creator",
    price: 27990000,
    discountPrice: 0,
    ram: "8GB",
    cpu: "Apple M2",
    gpu: "Apple GPU",
    storage: "256GB SSD",
    screen: "13.6 inch Retina",
    stock: 6,
    description: "May mong nhe, pin tot, phu hop hoc tap va sang tao co ban.",
    featured: false,
    isActive: true,
  },
];

async function seedProducts() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Product seeder completed");
  await mongoose.disconnect();
}

if (require.main === module) {
  seedProducts().catch((error) => {
    console.error("Product seeder failed:", error);
    process.exit(1);
  });
}

module.exports = {
  products,
  seedProducts,
};
