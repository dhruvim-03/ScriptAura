const express = require("express");
const app = express();
require("dotenv").config({ path: [".env.local", ".env"] });
const mongoose = require("mongoose");
const connectDB = require("./conn/conn");

const cors = require("cors");
const User = require("./routes/user");
const Books = require("./routes/book");
const Favourite = require("./routes/favourites")
const Cart = require("./routes/cart");
const Order = require("./routes/order");

app.use(express.json({ limit: "5mb" })); 
const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGINS || "https://sprightly-centaur-6e1ca3.netlify.app,http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "id", "bookid"]
  })
);

app.get("/health", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "degraded",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use("/api/v1", (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "The database is unavailable. Check the MongoDB URI and network access, then try again.",
    });
  }
  next();
});

// Routes
app.use("/api/v1", User);
app.use("/api/v1", Books);
app.use("/api/v1", Favourite);
app.use("/api/v1", Cart);
app.use("/api/v1", Order);
const PORT = process.env.PORT || 1000; 

const connectWithRetry = async () => {
  try {
    await connectDB();
  } catch (error) {
    const message = /querySrv|ENOTFOUND/i.test(error.message)
      ? "MongoDB hostname lookup failed. Verify the cluster hostname in backend/.env against a fresh Atlas connection string."
      : `MongoDB connection failed: ${error.message}`;
    console.error(`${message} Retrying in 30 seconds.`);
    const retryTimer = setTimeout(connectWithRetry, 30000);
    retryTimer.unref();
  }
};

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server started on port ${PORT}`);
  connectWithRetry();
});
