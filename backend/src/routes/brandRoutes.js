const express = require("express");
const {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../controllers/brandController");
const { protect } = require("../middlewares/authMiddleware");
const { isAdmin } = require("../middlewares/adminMiddleware");
const {
  validateObjectIdParam,
  validateBrandInput,
} = require("../middlewares/validateMiddleware");

const router = express.Router();

router.get("/", getBrands);
router.get("/:id", validateObjectIdParam("id"), getBrandById);
router.post("/", protect, isAdmin, validateBrandInput, createBrand);
router.put("/:id", protect, isAdmin, validateObjectIdParam("id"), validateBrandInput, updateBrand);
router.delete("/:id", protect, isAdmin, validateObjectIdParam("id"), deleteBrand);

module.exports = router;
