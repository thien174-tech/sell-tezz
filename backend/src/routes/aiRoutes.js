const express = require("express");
const { laptopChat, checkAiKey } = require("../controllers/aiController");
const { protect } = require("../middlewares/authMiddleware");
const { isAdmin } = require("../middlewares/adminMiddleware");
const { validateAiChatInput } = require("../middlewares/validateMiddleware");

const router = express.Router();

router.post("/laptop-chat", validateAiChatInput, laptopChat);
router.get("/check-key", protect, isAdmin, checkAiKey);

module.exports = router;
