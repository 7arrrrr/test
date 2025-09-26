// server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// تحقق من المفتاح
app.use((req, res, next) => {
  if (req.headers["x-api-key"] !== process.env.API_KEY) {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
});

// اتصال MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "roblox" })
  .then(() => console.log("Mongo connected"))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

const touchSchema = new mongoose.Schema(
  {
    userId: Number,
    username: String,
    blockName: String,
    blockNumber: Number,
    placeId: Number,
    jobId: String,
    ts: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Touch = mongoose.model("Touch", touchSchema);

// مسار الاستقبال
app.post("/events/block-touch", async (req, res) => {
  try {
    const { userId, username, blockName, blockNumber, placeId, jobId, ts } = req.body;

    // تحقق بسيط
    if (typeof userId !== "number" || !blockName) {
      return res.status(400).json({ error: "invalid payload" });
    }

    await Touch.create({ userId, username, blockName, blockNumber, placeId, jobId, ts });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "server error" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("API on :" + port));
