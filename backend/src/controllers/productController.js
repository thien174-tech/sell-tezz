const Product = require("../models/Product");

const Review = require("../models/Review");

const buildSort = (sort) => {
  switch (sort) {
    case "price_asc":
      return { price: 1 };
    case "price_desc":
      return { price: -1 };
    case "newest":
      return { createdAt: -1 };
    case "oldest":
      return { createdAt: 1 };
    case "best_seller":
      return { sold: -1 };
    default:
      return { createdAt: -1 };
  }
};

const getProducts = async (req, res) => {
  try {
    const {
      keyword,
      brand,
      category,
      minPrice,
      maxPrice,
      ram,
      cpu,
      gpu,
      sort,
    } = req.query;

    const query = { isActive: true };

    if (keyword) {
      query.name = { $regex: keyword, $options: "i" };
    }

    if (brand) {
      query.brand = brand;
    }

    if (category) {
      query.category = category;
    }

    if (ram) {
      query.ram = ram;
    }

    if (cpu) {
      query.cpu = { $regex: cpu, $options: "i" };
    }

    if (gpu) {
      query.gpu = { $regex: gpu, $options: "i" };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(query).sort(buildSort(sort));
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const reviews = await Review.find({ product: product._id }).populate(
      "user",
      "name avatar"
    );

    res.json({
      ...product.toObject(),
      reviews,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ featured: true, isActive: true })
      .sort({ createdAt: -1 })
      .limit(8);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNewProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(8);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBestSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ sold: -1, createdAt: -1 })
      .limit(8);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      message: "Tạo sản phẩm thành công",
      product,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json({
      message: "Cập nhật sản phẩm thành công",
      product,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    await product.deleteOne();

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getFeaturedProducts,
  getNewProducts,
  getBestSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
