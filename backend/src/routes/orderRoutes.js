const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/orderController");
const { protect } = require("../middlewares/authMiddleware");
const {
  validateObjectIdParam,
  validateOrderInput,
} = require("../middlewares/validateMiddleware");

router.use(protect);

router.post("/", validateOrderInput, createOrder);
router.get("/my-orders", getMyOrders);
router.get("/:id", validateObjectIdParam("id"), getOrderById);
router.put("/:id/cancel", validateObjectIdParam("id"), cancelOrder);

module.exports = router;
