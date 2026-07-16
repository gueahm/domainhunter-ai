const domainRoutes = require("./routes/domain.routes");
const companyRoutes = require("./routes/company.routes");
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        app: "DomainHunter AI",
        version: "0.1.0",
        status: "Running 🚀"
    });
});
app.use("/api/domain", domainRoutes);
app.use("/api/company", companyRoutes);
module.exports = app;