import { AI_GOAL_OPTIONS, MIN_AI_QUESTION_LENGTH } from "./constants.js";

const goalValues = new Set(AI_GOAL_OPTIONS.map((option) => option.value));

export function validateAiChatForm(form) {
  const question = String(form.question || "").trim();

  if (!question) {
    return "Nhap cau hoi truoc khi gui.";
  }

  if (question.length < MIN_AI_QUESTION_LENGTH) {
    return "Cau hoi qua ngan.";
  }

  if (form.goal && !goalValues.has(form.goal)) {
    return "Muc tieu su dung khong hop le.";
  }

  return "";
}
