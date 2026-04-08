const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");
const {
  validateProfileUpdateInput,
  validateChangePasswordInput,
} = require("../middlewares/validateMiddleware");

router.get("/profile", protect, getProfile);
router.put("/profile", protect, validateProfileUpdateInput, updateProfile);
router.put("/change-password", protect, validateChangePasswordInput, changePassword);

module.exports = router;
