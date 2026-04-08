const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("./app");

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sell-tezz";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    const server = app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${PORT} dang duoc su dung. Hay doi PORT trong file .env hoac dung tien trinh cu.`);
        return;
      }

      console.error("Server error:", error.message);
    });
  })
  .catch((error) => {
    console.error("MongoDB error:", error.message);
  });
