const OpenAI = require("openai");
const Product = require("../models/Product");
const Brand = require("../models/Brand");
const Category = require("../models/Category");

const purposes = {
  office: "Van phong / hoc tap",
  coding: "Lap trinh",
  design: "Thiet ke / do hoa",
  gaming: "Gaming",
  video: "Dung video / edit",
};

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("vi-VN")} VND`;

const extractBudgetNumber = (budget) => {
  if (typeof budget === "number" && Number.isFinite(budget)) {
    return budget;
  }

  const digits = String(budget || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
};

const buildProductLine = (product) =>
  [
    `- ${product.name}`,
    `hang ${product.brand}`,
    `nhom ${product.category}`,
    `gia ${formatCurrency(product.discountPrice || product.price)}`,
    `CPU ${product.cpu || "khong ro"}`,
    `GPU ${product.gpu || "khong ro"}`,
    `RAM ${product.ram || "khong ro"}`,
    `SSD ${product.storage || "khong ro"}`,
    `ton kho ${product.stock ?? 0}`,
    product.featured ? "noi bat" : null,
  ]
    .filter(Boolean)
    .join(", ");

const scoreProductRelevance = (product, questionText, budgetValue) => {
  let score = 0;
  const normalizedQuestion = normalizeText(questionText);
  const haystack = normalizeText(
    [
      product.name,
      product.brand,
      product.category,
      product.cpu,
      product.gpu,
      product.ram,
      product.storage,
      product.description,
    ].join(" ")
  );

  normalizedQuestion.split(/\s+/).forEach((term) => {
    if (term.length >= 2 && haystack.includes(term)) {
      score += 3;
    }
  });

  if (product.featured) {
    score += 2;
  }

  if ((product.stock || 0) > 0) {
    score += 2;
  }

  if (budgetValue) {
    const salePrice = Number(product.discountPrice || product.price || 0);
    const distance = Math.abs(salePrice - budgetValue);
    score += Math.max(0, 12 - Math.floor(distance / 3000000));
  }

  return score;
};

const buildLaptopContext = (laptop) => {
  if (!laptop) {
    return "Khong co du lieu laptop cu the.";
  }

  return [
    `Ten: ${laptop.name || "Khong ro"}`,
    `Hang: ${laptop.brand || "Khong ro"}`,
    `Gia: ${laptop.price || 0} VND`,
    `CPU: ${laptop.cpu || "Khong ro"}`,
    `GPU: ${laptop.gpu || "Khong ro"}`,
    `RAM: ${laptop.ram || 0} GB`,
    `SSD: ${laptop.storage || 0} GB`,
    `Man hinh: ${laptop.display || "Khong ro"}`,
    `Pin: ${laptop.battery || "Khong ro"}`,
    `Tom tat: ${laptop.summary || "Khong co"}`,
  ].join("\n");
};

const buildCatalogStats = (products) => {
  const prices = products
    .map((product) => Number(product.discountPrice || product.price || 0))
    .filter((price) => Number.isFinite(price) && price > 0);

  if (!prices.length) {
    return "Chua co du lieu gia san pham trong database.";
  }

  return [
    `Tong so san pham dang ban: ${products.length}`,
    `Gia thap nhat: ${formatCurrency(Math.min(...prices))}`,
    `Gia cao nhat: ${formatCurrency(Math.max(...prices))}`,
  ].join("\n");
};

const buildShopContext = async ({ question, goal, budget, laptop }) => {
  const [products, brands, categories] = await Promise.all([
    Product.find({ isActive: true })
      .sort({ featured: -1, sold: -1, createdAt: -1 })
      .lean(),
    Brand.find({ isActive: true }).sort({ name: 1 }).lean(),
    Category.find({ isActive: true }).sort({ name: 1 }).lean(),
  ]);

  const budgetValue = extractBudgetNumber(budget);
  const questionText = [question, goal, laptop?.name, laptop?.brand]
    .filter(Boolean)
    .join(" ");

  const relevantProducts = [...products]
    .sort(
      (first, second) =>
        scoreProductRelevance(second, questionText, budgetValue) -
        scoreProductRelevance(first, questionText, budgetValue)
    )
    .slice(0, 8);

  return [
    "Thong tin thuc te tu database cua shop:",
    buildCatalogStats(products),
    `Thuong hieu hien co: ${
      brands.length ? brands.map((brand) => brand.name).join(", ") : "Chua co"
    }`,
    `Danh muc hien co: ${
      categories.length
        ? categories.map((category) => category.name).join(", ")
        : "Chua co"
    }`,
    "Cac san pham lien quan nhat trong shop:",
    relevantProducts.length
      ? relevantProducts.map(buildProductLine).join("\n")
      : "- Chua co san pham phu hop",
  ].join("\n");
};

const responseSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    answer: { type: "string" },
    fit: {
      anyOf: [{ type: "number" }, { type: "null" }],
    },
    verdict: { type: "string" },
    reasons: {
      type: "array",
      items: { type: "string" },
    },
    warnings: {
      type: "array",
      items: { type: "string" },
    },
    recommendedActions: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "answer",
    "fit",
    "verdict",
    "reasons",
    "warnings",
    "recommendedActions",
  ],
};

const buildUserPrompt = ({
  laptop,
  goal,
  budget,
  extraNeeds,
  question,
  shopContext,
}) =>
  [
    "Du lieu dau vao:",
    buildLaptopContext(laptop),
    "",
    shopContext || "Chua tai duoc du lieu database cua shop.",
    `Muc dich: ${purposes[goal] || goal || "Chua chon"}`,
    `Ngan sach: ${budget || "Chua nhap"}`,
    `Yeu cau them: ${extraNeeds || "Khong co"}`,
    `Cau hoi cua khach: ${question}`,
    "",
    "Hay tra JSON voi cac truong:",
    "- answer: cau tra loi tu nhien de hien thi cho nguoi dung",
    "- fit: so tu 0 den 100 neu du du lieu, neu khong du thi dung null",
    "- verdict: 'Phu hop tot', 'Phu hop tuong doi', 'Chua phu hop' hoac 'Can them thong tin'",
    "- reasons: mang cac y chinh",
    "- warnings: mang cac luu y ngan gon",
    "- recommendedActions: mang goi y tiep theo",
  ].join("\n");

const aiSystemPrompt =
  "Ban la AI tu van laptop cho web ban hang SELL-TEZZ. Ban duoc cung cap du lieu thuc te tu database cua shop va phai uu tien su dung no khi tra loi. Tra loi bang tieng Viet, tu nhien, thuc te, khong phong dai. Khi nguoi dung hoi ve san pham cua shop, thuong hieu, tam gia, ton kho, hay dua tren du lieu database. Neu thieu du lieu thi noi ro gioi han. Uu tien phan tich theo nhu cau, ngan sach, do phu hop va dua goi y de hieu cho khach hang.";

const normalizeParsedResult = (parsed) => ({
  answer: parsed.answer || "",
  fit: typeof parsed.fit === "number" ? parsed.fit : null,
  verdict: parsed.verdict || "Can them thong tin",
  reasons: Array.isArray(parsed.reasons) ? parsed.reasons : [],
  warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
  recommendedActions: Array.isArray(parsed.recommendedActions)
    ? parsed.recommendedActions
    : [],
});

const parseJsonResponse = (text) => {
  const trimmed = String(text || "").trim();
  const withoutCodeFence = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  return normalizeParsedResult(JSON.parse(withoutCodeFence));
};

const getProviderCandidates = () => {
  const candidates = [];

  if (process.env.OPENROUTER_API_KEY) {
    candidates.push({
      provider: "openrouter",
      apiKey: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
    });
  }

  if (process.env.OPENAI_API_KEY) {
    candidates.push({
      provider: "openai",
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || "gpt-5.2",
    });
  }

  if (candidates.length === 0) {
    const error = new Error(
      "No AI provider configured. Set OPENROUTER_API_KEY or OPENAI_API_KEY."
    );
    error.statusCode = 500;
    throw error;
  }

  return candidates;
};

const normalizeAiErrorMessage = (error, provider) => {
  const statusCode = error.statusCode || error.status || 500;
  const rawMessage = String(error.message || "AI request failed");

  if (statusCode === 429) {
    return {
      statusCode,
      message: `Dich vu AI ${provider} dang het han muc hoac bi gioi han tam thoi. Backend se thu provider khac neu co.`,
    };
  }

  return {
    statusCode,
    message: rawMessage,
  };
};

const askOpenAI = async ({ model, apiKey, payload }) => {
  const client = new OpenAI({ apiKey });

  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text: aiSystemPrompt,
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: buildUserPrompt(payload),
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "laptop_chat_response",
        schema: responseSchema,
        strict: true,
      },
    },
  });

  return parseJsonResponse(response.output_text);
};

const askOpenRouter = async ({ model, apiKey, payload }) => {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5000",
      "X-Title": "SELL-TEZZ",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: `${aiSystemPrompt} Luon tra ve dung JSON hop le, khong viet them markdown hay giai thich ngoai JSON.`,
        },
        {
          role: "user",
          content: buildUserPrompt(payload),
        },
      ],
      temperature: 0.7,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const message =
      data?.error?.message || data?.message || "OpenRouter request failed";
    const error = new Error(message);
    error.statusCode = response.status;
    throw error;
  }

  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    const error = new Error("OpenRouter returned an empty response");
    error.statusCode = 502;
    throw error;
  }

  return parseJsonResponse(content);
};

const askWithProvider = async (providerConfig, payload) =>
  providerConfig.provider === "openrouter"
    ? askOpenRouter({ ...providerConfig, payload })
    : askOpenAI({ ...providerConfig, payload });

const laptopChat = async (req, res) => {
  try {
    const { laptop, goal, budget, extraNeeds, question } = req.body;

    if (!question || !String(question).trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const shopContext = await buildShopContext({
      laptop,
      goal,
      budget,
      question,
    });
    const payload = { laptop, goal, budget, extraNeeds, question, shopContext };

    const providerCandidates = getProviderCandidates();
    let lastError = null;

    for (const providerConfig of providerCandidates) {
      try {
        const result = await askWithProvider(providerConfig, payload);

        return res.json({
          success: true,
          message: "AI analysis completed",
          provider: providerConfig.provider,
          data: result,
        });
      } catch (providerError) {
        const normalizedError = normalizeAiErrorMessage(
          providerError,
          providerConfig.provider
        );
        lastError = {
          ...normalizedError,
          provider: providerConfig.provider,
        };

        if (normalizedError.statusCode !== 429) {
          break;
        }
      }
    }

    return res.status(lastError?.statusCode || 500).json({
      success: false,
      message:
        lastError?.statusCode === 429
          ? "Tat ca dich vu AI hien tai deu dang het han muc hoac chua san sang. Hay doi key khac, doi it phut, hoac bat mock AI."
          : lastError?.message || "AI request failed",
      provider: lastError?.provider || null,
    });
  } catch (error) {
    const statusCode = error.statusCode || error.status || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "AI request failed",
    });
  }
};

const checkAiKey = async (req, res) => {
  try {
    const providerCandidates = getProviderCandidates();
    const statuses = providerCandidates.map((providerConfig) => ({
      provider: providerConfig.provider,
      model: providerConfig.model,
      configured: true,
      message:
        "Provider da duoc cau hinh trong backend. Live probe da bi tat de tranh lo thong tin va ton chi phi AI.",
    }));

    const activeProvider = statuses[0] || null;

    return res.json({
      success: true,
      configured: statuses.length > 0,
      activeProvider: activeProvider?.provider || null,
      liveProbeEnabled: false,
      statuses,
    });
  } catch (error) {
    const statusCode = error.statusCode || error.status || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "AI key check failed",
    });
  }
};

module.exports = {
  laptopChat,
  checkAiKey,
};
