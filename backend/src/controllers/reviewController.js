const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");

const createReview = async (req, res) => {
  try {
    const { product, rating, comment } = req.body;
    const normalizedRating = Number(rating);

    if (!Number.isFinite(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
      return res.status(400).json({ message: "Rating phai trong khoang 1 den 5" });
    }

    const existingReview = await Review.findOne({
      user: req.user._id,
      product,
    });

    if (existingReview) {
      return res.status(400).json({ message: "Bạn đã review sản phẩm này rồi" });
    }

    const purchased = await Order.findOne({
      user: req.user._id,
      "items.product": product,
      orderStatus: "delivered",
    });

    if (!purchased) {
      return res.status(403).json({ message: "Bạn cần mua sản phẩm trước khi review" });
    }

    const productExists = await Product.findById(product);
    if (!productExists) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const review = await Review.create({
      user: req.user._id,
      product,
      rating: normalizedRating,
      comment,
    });

    const populatedReview = await Review.findById(review._id).populate(
      "user",
      "name avatar"
    );

    res.status(201).json({
      message: "Tạo đánh giá thành công",
      review: populatedReview,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReviewsByProduct = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền sửa đánh giá này" });
    }

    if (req.body.rating !== undefined) {
      const normalizedRating = Number(req.body.rating);
      if (!Number.isFinite(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
        return res.status(400).json({ message: "Rating phai trong khoang 1 den 5" });
      }
      review.rating = normalizedRating;
    }
    review.comment = req.body.comment ?? review.comment;
    await review.save();

    const populatedReview = await Review.findById(review._id).populate(
      "user",
      "name avatar"
    );

    res.json({
      message: "Cập nhật đánh giá thành công",
      review: populatedReview,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Bạn không có quyền xóa đánh giá này" });
    }

    await review.deleteOne();

    res.json({ message: "Xóa đánh giá thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createReview,
  getReviewsByProduct,
  updateReview,
  deleteReview,
};
