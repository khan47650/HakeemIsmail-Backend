require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const videoRoutes = require("./routes/videoRoutes");
const shortRoutes = require("./routes/shortRoutes");
const articleRoutes = require("./routes/articleRoutes");
const contactMessageRoutes = require("./routes/contactMessageRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const blogRoutes = require("./routes/blogRoutes.js");
const categoryRoutes = require("./routes/categoryRoutes.js");
const sliderImageRoutes = require("./routes/sliderImageRoutes");
const luckyDrawRoutes = require("./routes/luckyDrawRoutes.js");

const app = express();

const connectDB = require("./config/db");

connectDB();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "https://hakeem-ismail.com",
      "https://www.hakeem-ismail.com",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/shorts", shortRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/contact-messages", contactMessageRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/blogs", blogRoutes);
app.use('/api/categories', categoryRoutes);
app.use("/api/slider-images", sliderImageRoutes);
app.use("/api/lucky-draw", luckyDrawRoutes);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});