const express = require("express");
const router = express.Router();
const {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");
const { protect } = require("../middlewares/authMiddleware");
const { validateObjectIdParam } = require("../middlewares/validateMiddleware");

router.use(protect);

router.get("/", getWishlist);
router.post("/:productId", validateObjectIdParam("productId"), toggleWishlist);
router.delete("/:productId", validateObjectIdParam("productId"), removeFromWishlist);

module.exports = router;
