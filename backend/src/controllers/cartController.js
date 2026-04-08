const Cart = require("../models/Cart");
const Product = require("../models/Product");

const calculateTotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

const normalizeQuantity = (value) => Number.parseInt(value, 10);

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [], totalPrice: 0 });
    cart = await Cart.findById(cart._id).populate("items.product");
  }

  return cart;
};

const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const normalizedQuantity = normalizeQuantity(quantity);

    if (!productId) {
      return res.status(400).json({ message: "Thieu productId" });
    }

    if (!Number.isInteger(normalizedQuantity) || normalizedQuantity <= 0) {
      return res.status(400).json({ message: "So luong phai la so nguyen duong" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Khong tim thay san pham" });
    }

    if (!product.isActive) {
      return res.status(400).json({ message: "San pham hien khong con ban" });
    }

    if (product.stock < normalizedQuantity) {
      return res.status(400).json({ message: "So luong ton kho khong du" });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [], totalPrice: 0 });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      const nextQuantity = existingItem.quantity + normalizedQuantity;

      if (product.stock < nextQuantity) {
        return res.status(400).json({ message: "So luong ton kho khong du" });
      }

      existingItem.quantity = nextQuantity;
    } else {
      cart.items.push({
        product: product._id,
        quantity: normalizedQuantity,
        price: product.discountPrice > 0 ? product.discountPrice : product.price,
      });
    }

    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate("items.product");

    res.json({
      message: "Them vao gio hang thanh cong",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;
    const normalizedQuantity = normalizeQuantity(quantity);

    if (!Number.isInteger(normalizedQuantity) || normalizedQuantity <= 0) {
      return res.status(400).json({ message: "So luong phai la so nguyen duong" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Khong tim thay gio hang" });
    }

    const item = cart.items.find((cartItem) => cartItem.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ message: "San pham khong co trong gio hang" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Khong tim thay san pham" });
    }

    if (!product.isActive) {
      return res.status(400).json({ message: "San pham hien khong con ban" });
    }

    if (product.stock < normalizedQuantity) {
      return res.status(400).json({ message: "So luong ton kho khong du" });
    }

    item.quantity = normalizedQuantity;
    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate("items.product");

    res.json({
      message: "Cap nhat gio hang thanh cong",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Khong tim thay gio hang" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== req.params.productId
    );
    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate("items.product");

    res.json({
      message: "Xoa san pham khoi gio hang thanh cong",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.json({ message: "Xoa toan bo gio hang thanh cong", cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
