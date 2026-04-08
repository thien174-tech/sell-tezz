const Brand = require("../models/Brand");
const Product = require("../models/Product");
const slugify = require("../utils/slugify");

const getBrands = async (req, res) => {
  try {
    const savedBrands = await Brand.find({ isActive: true }).sort({ name: 1 });
    const productBrands = await Product.distinct("brand", { isActive: true });

    const mergedMap = new Map();

    for (const brand of savedBrands) {
      mergedMap.set(brand.name.toLowerCase(), {
        id: brand._id,
        name: brand.name,
        slug: brand.slug,
        logo: brand.logo,
        description: brand.description,
        isActive: brand.isActive,
      });
    }

    for (const brandName of productBrands) {
      const normalizedName = String(brandName || "").trim();

      if (!normalizedName) continue;

      const key = normalizedName.toLowerCase();
      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          id: null,
          name: normalizedName,
          slug: slugify(normalizedName),
          logo: "",
          description: "",
          isActive: true,
        });
      }
    }

    res.json(Array.from(mergedMap.values()).sort((a, b) => a.name.localeCompare(b.name)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({ message: "Không tìm thấy thương hiệu" });
    }

    res.json(brand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBrand = async (req, res) => {
  try {
    const brand = await Brand.create({
      name: req.body.name,
      slug: req.body.slug || slugify(req.body.name),
      logo: req.body.logo || "",
      description: req.body.description || "",
      isActive: req.body.isActive ?? true,
    });

    res.status(201).json({
      message: "Tạo thương hiệu thành công",
      brand,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateBrand = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) {
      payload.slug = slugify(payload.name);
    }

    const brand = await Brand.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!brand) {
      return res.status(404).json({ message: "Không tìm thấy thương hiệu" });
    }

    res.json({
      message: "Cập nhật thương hiệu thành công",
      brand,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      return res.status(404).json({ message: "Không tìm thấy thương hiệu" });
    }

    await brand.deleteOne();

    res.json({ message: "Xóa thương hiệu thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
