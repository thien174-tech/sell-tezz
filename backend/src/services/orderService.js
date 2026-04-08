const calculateOrderTotal = (items = []) =>
  items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

const mapCartItemsToOrderItems = (items = []) =>
  items.map((item) => ({
    product: item.product?._id || item.product,
    name: item.product?.name || item.name || "",
    image: item.product?.thumbnail || item.image || "",
    quantity: Number(item.quantity || 0),
    price: Number(item.price || 0),
  }));

module.exports = {
  calculateOrderTotal,
  mapCartItemsToOrderItems,
};
