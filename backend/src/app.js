const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");

// Import models to ensure associations are registered
require("./config/syncDb");

const domainRoutes = require("./routes/domain.routes");
const companyRoutes = require("./routes/company.routes");

const app = express();

app.use(cors());
app.use(express.json());

// Synchronize database on startup (highly robust)
sequelize.sync()
  .then(() => {
    console.log("💾 PostgreSQL Database connected & synchronized!");
  })
  .catch(err => {
    console.error("⚠️ Database synchronization failed on startup:", err);
  });

app.get("/", (req, res) => {
  res.json({
    app: "DomainHunter AI",
    version: "1.0.0",
    status: "Running with PostgreSQL 🚀"
  });
});

app.use("/api/domain", domainRoutes);
app.use("/api/company", companyRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: err.message || "An unexpected error occurred"
  });
});

module.exports = app;
