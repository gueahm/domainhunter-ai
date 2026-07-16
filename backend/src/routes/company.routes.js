const express = require("express");
const router = express.Router();

const { searchCompaniesByIndustry } = require("../services/company.service");

router.get("/search", async (req, res) => {
  const { industry } = req.query;

  if (!industry) {
    return res.status(400).json({
      success: false,
      message: "Industry is required"
    });
  }

  const companies = await searchCompaniesByIndustry([industry]);

  res.json({
    success: true,
    industry,
    count: companies.length,
    companies
  });
});

module.exports = router;