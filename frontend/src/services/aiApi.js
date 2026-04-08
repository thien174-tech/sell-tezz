const AI_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function askLaptopAI(payload) {
  const response = await fetch(`${AI_BASE_URL}/ai/laptop-chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    if (response.status === 429) {
      throw new Error(
        result.message ||
          "AI hiện đang hết hạn mức. Thử đổi key khác, đợi ít phút hoặc bật mock AI để demo."
      );
    }

    throw new Error(result.message || "Yêu cầu AI thất bại");
  }

  return result;
}

export async function checkAiKey() {
  const response = await fetch(`${AI_BASE_URL}/ai/check-key`);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Kiểm tra khóa AI thất bại");
  }

  return result;
}
