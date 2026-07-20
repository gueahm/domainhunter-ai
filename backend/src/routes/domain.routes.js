const express = require("express");
const router = express.Router();

const { processDomainAnalysis } = require("../services/domain.service");
const Domain = require("../models/domain.model");
const Report = require("../models/report.model");
const Company = require("../models/company.model");
const Post = require("../models/post.model");

// Analyze domain endpoint (POST)
router.post("/analyze", async (req, res, next) => {
  try {
    const { domain } = req.body;

    if (!domain) {
      return res.status(400).json({
        success: false,
        error: "Domain is required"
      });
    }

    const result = await processDomainAnalysis(domain);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error("Error in domain analysis route:", error);
    res.status(500).json({
      success: false,
      error: "An error occurred during domain analysis: " + error.message
    });
  }
});

// List all analyzed domains endpoint (GET)
router.get("/list", async (req, res) => {
  try {
    const domains = await Domain.findAll({
      order: [["updatedAt", "DESC"]]
    });
    res.json({
      success: true,
      domains
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get a specific report of an already analyzed domain (GET)
router.get("/report/:id", async (req, res) => {
  try {
    const domainId = req.params.id;
    const domain = await Domain.findByPk(domainId);

    if (!domain) {
      return res.status(404).json({
        success: false,
        error: "Domain analysis not found"
      });
    }

    const reportRecords = await Report.findAll({
      where: { domainId },
      include: [
        {
          model: Company,
          include: [Post]
        }
      ]
    });

    const reports = reportRecords.map(rec => {
      const company = rec.Company;
      const posts = company.Posts.map(p => ({
        id: p.id,
        source: p.source,
        title: p.title,
        content: p.content,
        url: p.url,
        publishedAt: p.publishedAt,
        detectedSignal: p.detectedSignal,
        signalScore: p.signalScore,
        signalKeywords: p.signalKeywords
      }));

      // Reconstruct scoring factors / breakdown heuristically for display if needed
      return {
        companyId: company.id,
        companyName: company.name,
        website: company.website,
        industry: company.industry,
        country: company.country,
        employees: company.employees,
        funding: company.funding,
        ceo: company.ceo,
        linkedinUrl: company.linkedinUrl,
        buyerScore: rec.buyerScore,
        recommendation: rec.recommendation,
        reasoning: rec.reasoning,
        suggestedEmail: rec.suggestedEmail,
        suggestedLinkedinMessage: rec.suggestedLinkedinMessage,
        posts
      };
    });

    reports.sort((a, b) => b.buyerScore - a.buyerScore);

    res.json({
      success: true,
      data: {
        id: domain.id,
        domain: domain.domainName,
        brand: domain.brand,
        keywords: domain.keywords,
        extension: domain.extension,
        industries: domain.industries,
        reports,
        analyzedAt: domain.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
