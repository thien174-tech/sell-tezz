const express = require("express");
const router = express.Router();
const {
  createReview,
  getReviewsByProduct,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");
const { protect } = require("../middlewares/authMiddleware");
const {
  validateObjectIdParam,
  validateReviewInput,
  validateReviewUpdateInput,
} = require("../middlewares/validateMiddleware");

router.get("/product/:productId", validateObjectIdParam("productId"), getReviewsByProduct);
router.post("/", protect, validateReviewInput, createReview);
router.put("/:id", protect, validateObjectIdParam("id"), validateReviewUpdateInput, updateReview);
router.delete("/:id", protect, validateObjectIdParam("id"), deleteReview);

module.exports = router;
