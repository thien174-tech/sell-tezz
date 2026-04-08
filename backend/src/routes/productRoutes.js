const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  getFeaturedProducts,
  getNewProducts,
  getBestSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middlewares/authMiddleware");
const { isAdmin } = require("../middlewares/adminMiddleware");
const { validateObjectIdParam } = require("../middlewares/validateMiddleware");

router.get("/featured", getFeaturedProducts);
router.get("/new", getNewProducts);
router.get("/best-seller", getBestSellerProducts);
router.get("/", getProducts);
router.get("/:id", validateObjectIdParam("id"), getProductById);

router.post("/", protect, isAdmin, createProduct);
router.put("/:id", protect, isAdmin, validateObjectIdParam("id"), updateProduct);
router.delete("/:id", protect, isAdmin, validateObjectIdParam("id"), deleteProduct);

module.exports = router;
