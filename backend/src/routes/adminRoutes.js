const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  toggleBlockUser,
  updateUserRole,
  getAllOrdersAdmin,
  updateOrderStatus,
} = require("../controllers/adminController");

const { protect } = require("../middlewares/authMiddleware");
const { isAdmin } = require("../middlewares/adminMiddleware");
const { validateObjectIdParam } = require("../middlewares/validateMiddleware");

router.use(protect, isAdmin);

router.get("/dashboard", getDashboardStats);

router.get("/users", getAllUsers);
router.put("/users/:id/block", validateObjectIdParam("id"), toggleBlockUser);
router.put("/users/:id/role", validateObjectIdParam("id"), updateUserRole);

router.get("/orders", getAllOrdersAdmin);
router.put("/orders/:id/status", validateObjectIdParam("id"), updateOrderStatus);

module.exports = router;
