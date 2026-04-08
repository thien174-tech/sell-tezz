const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

const calculateTotal = (items) =>
  items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

const createOrder = async (req, res) => {
  try {
    const { shippingInfo, paymentMethod } = req.body;
    const allowedPaymentMethods = ["COD", "VNPAY", "MOMO"];

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Gio hang dang trong" });
    }

    if (
      !shippingInfo ||
      !shippingInfo.fullName ||
      !shippingInfo.phone ||
      !shippingInfo.address
    ) {
      return res.status(400).json({ message: "Thong tin giao hang chua day du" });
    }

    if (paymentMethod && !allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ message: "Phuong thuc thanh toan khong hop le" });
    }

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);

      if (!product || !product.isActive || product.stock < item.quantity) {
        return res.status(400).json({
          message: `San pham ${item.product?.name || ""} khong du ton kho`,
        });
      }
    }

    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.thumbnail || item.product.images?.[0] || "",
      quantity: item.quantity,
      price: item.price,
    }));

    const totalPrice = calculateTotal(orderItems);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingInfo,
      paymentMethod: paymentMethod || "COD",
      totalPrice,
    });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity, sold: item.quantity },
      });
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({
      message: "Tao don hang thanh cong",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Khong tim thay don hang" });
    }

    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Ban khong co quyen xem don hang nay" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Khong tim thay don hang" });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Ban khong co quyen huy don hang nay" });
    }

    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Khong the huy don hang o trang thai hien tai" });
    }

    order.orderStatus = "cancelled";
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }

    res.json({
      message: "Huy don hang thanh cong",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};
