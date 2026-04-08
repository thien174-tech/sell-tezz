const slugify = require("../utils/slugify");

const buildProductSort = (sort) => {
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

const buildProductQuery = (params = {}) => {
  const query = { isActive: true };

  if (params.keyword) {
    query.name = { $regex: params.keyword, $options: "i" };
  }

  if (params.brand) query.brand = params.brand;
  if (params.category) query.category = params.category;
  if (params.ram) query.ram = params.ram;
  if (params.cpu) query.cpu = { $regex: params.cpu, $options: "i" };
  if (params.gpu) query.gpu = { $regex: params.gpu, $options: "i" };

  if (params.minPrice || params.maxPrice) {
    query.price = {};
    if (params.minPrice) query.price.$gte = Number(params.minPrice);
    if (params.maxPrice) query.price.$lte = Number(params.maxPrice);
  }

  return query;
};

const normalizeProductPayload = (payload = {}) => ({
  ...payload,
  slug: payload.slug || (payload.name ? slugify(payload.name) : ""),
});

module.exports = {
  buildProductSort,
  buildProductQuery,
  normalizeProductPayload,
};
