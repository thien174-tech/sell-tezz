const sendMail = async ({ to, subject, text, html = "" }) => {
  const payload = {
    to,
    subject,
    text,
    html,
    sentAt: new Date().toISOString(),
    delivered: false,
    transport: "console_stub",
  };

  console.log("[mailService] Email stub:", payload);
  return payload;
};

module.exports = {
  sendMail,
};
