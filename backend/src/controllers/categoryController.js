const Category = require("../models/Category");
const Product = require("../models/Product");

const getCategories = async (req, res) => {
  try {
    const savedCategories = await Category.find({ isActive: true }).sort({ name: 1 });
    const productCategories = await Product.distinct("category", { isActive: true });

    const mergedMap = new Map();

    for (const category of savedCategories) {
      mergedMap.set(category.name.toLowerCase(), {
        id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        isActive: category.isActive,
      });
    }

    for (const categoryName of productCategories) {
      const normalizedName = String(categoryName || "").trim();

      if (!normalizedName) continue;

      const key = normalizedName.toLowerCase();
      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          id: null,
          name: normalizedName,
          slug: normalizedName.toLowerCase().replace(/\s+/g, "-"),
          description: "",
          isActive: true,
        });
      }
    }

    res.json(
      Array.from(mergedMap.values()).sort((a, b) => a.name.localeCompare(b.name))
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
};
