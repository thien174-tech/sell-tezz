const ApiError = require("../utils/ApiError");
const validateObjectId = require("../utils/validateObjectId");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;
const AI_GOALS = ["office", "coding", "design", "gaming", "video"];
const PAYMENT_METHODS = ["COD", "VNPAY", "MOMO"];

const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === "";

const ensure = (condition, statusCode, message) => {
  if (!condition) {
    throw new ApiError(statusCode, message);
  }
};

const withValidation = (validator) => {
  return (req, res, next) => {
    try {
      validator(req);
      next();
    } catch (error) {
      next(error);
    }
  };
};

const validateRequiredFields = (fields = []) =>
  withValidation((req) => {
    const missingFields = fields.filter((field) => isBlank(req.body[field]));
    ensure(
      missingFields.length === 0,
      400,
      `Thieu truong bat buoc: ${missingFields.join(", ")}`
    );
  });

const validateObjectIdParam = (paramName = "id") =>
  withValidation((req) => {
    ensure(
      validateObjectId(req.params[paramName]),
      400,
      `ObjectId khong hop le cho tham so: ${paramName}`
    );
  });

const validateRegisterInput = withValidation((req) => {
  const { name, email, password } = req.body;

  ensure(!isBlank(name), 400, "Ten khong duoc de trong");
  ensure(String(name).trim().length >= 2, 400, "Ten phai co it nhat 2 ky tu");
  ensure(!isBlank(email), 400, "Email khong duoc de trong");
  ensure(EMAIL_REGEX.test(String(email).trim()), 400, "Email khong hop le");
  ensure(!isBlank(password), 400, "Mat khau khong duoc de trong");
  ensure(String(password).length >= 6, 400, "Mat khau phai co it nhat 6 ky tu");
});

const validateLoginInput = withValidation((req) => {
  const { email, password } = req.body;

  ensure(!isBlank(email), 400, "Email khong duoc de trong");
  ensure(EMAIL_REGEX.test(String(email).trim()), 400, "Email khong hop le");
  ensure(!isBlank(password), 400, "Mat khau khong duoc de trong");
});

const validateForgotPasswordInput = withValidation((req) => {
  ensure(!isBlank(req.body.email), 400, "Email khong duoc de trong");
  ensure(
    EMAIL_REGEX.test(String(req.body.email).trim()),
    400,
    "Email khong hop le"
  );
});

const validateResetPasswordInput = withValidation((req) => {
  const { token, password } = req.body;

  ensure(!isBlank(token), 400, "Token khong duoc de trong");
  ensure(!isBlank(password), 400, "Mat khau khong duoc de trong");
  ensure(String(password).length >= 6, 400, "Mat khau phai co it nhat 6 ky tu");
});

const validateProfileUpdateInput = withValidation((req) => {
  const { name, phone, avatar } = req.body;

  if (name !== undefined) {
    ensure(!isBlank(name), 400, "Ten khong duoc de trong");
    ensure(String(name).trim().length >= 2, 400, "Ten phai co it nhat 2 ky tu");
  }

  if (phone !== undefined && !isBlank(phone)) {
    ensure(PHONE_REGEX.test(String(phone).trim()), 400, "So dien thoai khong hop le");
  }

  if (avatar !== undefined && !isBlank(avatar)) {
    ensure(String(avatar).trim().length <= 500, 400, "Avatar URL qua dai");
  }
});

const validateChangePasswordInput = withValidation((req) => {
  const { currentPassword, newPassword } = req.body;

  ensure(!isBlank(currentPassword), 400, "Mat khau hien tai khong duoc de trong");
  ensure(!isBlank(newPassword), 400, "Mat khau moi khong duoc de trong");
  ensure(
    String(newPassword).length >= 6,
    400,
    "Mat khau moi phai co it nhat 6 ky tu"
  );
  ensure(
    currentPassword !== newPassword,
    400,
    "Mat khau moi phai khac mat khau hien tai"
  );
});

const validateCartInput = withValidation((req) => {
  const { productId, quantity } = req.body;
  const normalizedQuantity = Number.parseInt(quantity, 10);

  ensure(!isBlank(productId), 400, "productId khong duoc de trong");
  ensure(validateObjectId(productId), 400, "productId khong hop le");
  ensure(Number.isInteger(normalizedQuantity), 400, "So luong phai la so nguyen");
  ensure(normalizedQuantity > 0, 400, "So luong phai lon hon 0");
});

const validateOrderInput = withValidation((req) => {
  const { shippingInfo, paymentMethod } = req.body;

  ensure(shippingInfo && typeof shippingInfo === "object", 400, "Thieu thong tin giao hang");
  ensure(!isBlank(shippingInfo.fullName), 400, "Ho ten nguoi nhan khong duoc de trong");
  ensure(!isBlank(shippingInfo.phone), 400, "So dien thoai nguoi nhan khong duoc de trong");
  ensure(PHONE_REGEX.test(String(shippingInfo.phone).trim()), 400, "So dien thoai nguoi nhan khong hop le");
  ensure(!isBlank(shippingInfo.address), 400, "Dia chi giao hang khong duoc de trong");

  if (!isBlank(paymentMethod)) {
    ensure(
      PAYMENT_METHODS.includes(paymentMethod),
      400,
      "Phuong thuc thanh toan khong hop le"
    );
  }
});

const validateReviewInput = withValidation((req) => {
  const { product, rating } = req.body;
  const normalizedRating = Number(rating);

  ensure(!isBlank(product), 400, "product khong duoc de trong");
  ensure(validateObjectId(product), 400, "product khong hop le");
  ensure(Number.isFinite(normalizedRating), 400, "Rating phai la so");
  ensure(normalizedRating >= 1 && normalizedRating <= 5, 400, "Rating phai trong khoang 1 den 5");
});

const validateReviewUpdateInput = withValidation((req) => {
  if (req.body.rating !== undefined) {
    const normalizedRating = Number(req.body.rating);
    ensure(Number.isFinite(normalizedRating), 400, "Rating phai la so");
    ensure(
      normalizedRating >= 1 && normalizedRating <= 5,
      400,
      "Rating phai trong khoang 1 den 5"
    );
  }
});

const validateBrandInput = withValidation((req) => {
  ensure(!isBlank(req.body.name), 400, "Ten thuong hieu khong duoc de trong");
  ensure(
    String(req.body.name).trim().length >= 2,
    400,
    "Ten thuong hieu phai co it nhat 2 ky tu"
  );
});

const validateAiChatInput = withValidation((req) => {
  const { question, goal } = req.body;

  ensure(!isBlank(question), 400, "Question khong duoc de trong");
  ensure(String(question).trim().length >= 2, 400, "Question qua ngan");

  if (!isBlank(goal)) {
    ensure(AI_GOALS.includes(goal), 400, "Muc tieu su dung khong hop le");
  }
});

module.exports = {
  validateRequiredFields,
  validateObjectIdParam,
  validateRegisterInput,
  validateLoginInput,
  validateForgotPasswordInput,
  validateResetPasswordInput,
  validateProfileUpdateInput,
  validateChangePasswordInput,
  validateCartInput,
  validateOrderInput,
  validateReviewInput,
  validateReviewUpdateInput,
  validateBrandInput,
  validateAiChatInput,
};
