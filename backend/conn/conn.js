const mongoose = require("mongoose");

const conn = async () => {
  if (!process.env.URI) {
    throw new Error("Missing required environment variable: URI");
  }

  await mongoose.connect(process.env.URI);
  console.log("MongoDB connected");
};

module.exports = conn;
