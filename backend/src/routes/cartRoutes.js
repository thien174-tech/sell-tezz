const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");
const { protect } = require("../middlewares/authMiddleware");
const {
  validateObjectIdParam,
  validateCartInput,
} = require("../middlewares/validateMiddleware");

router.use(protect);

router.get("/", getCart);
router.post("/add", validateCartInput, addToCart);
router.put("/update/:productId", validateObjectIdParam("productId"), updateCartItem);
router.delete("/remove/:productId", validateObjectIdParam("productId"), removeCartItem);
router.delete("/clear", clearCart);

module.exports = router;
