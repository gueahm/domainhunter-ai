const industryKeywords = require("../data/industryKeywords");
const { inferIndustries } = require("../ai/brandInference");
const Domain = require("../models/domain.model");
const Company = require("../models/company.model");
const Post = require("../models/post.model");
const Report = require("../models/report.model");
const { analyzePostWithAI, generateAIReportWithAI } = require("./openai.service");

/**
 * Splits a brand name into reasonable keywords based on typical subwords or common syllables.
 */
function extractKeywords(brand) {
  const commonKeywords = [
    "ori", "next", "health", "pay", "green", "tech", "ai", "sol", "bio", "med", "eco",
    "solar", "fin", "bank", "corp", "net", "sys", "flex", "smart", "nova", "future"
  ];

  const extracted = [];
  let remaining = brand.toLowerCase();

  // Try to find matching subwords
  commonKeywords.forEach(kw => {
    if (remaining.includes(kw)) {
      extracted.push(kw.charAt(0).toUpperCase() + kw.slice(1));
    }
  });

  // If we couldn't split, return capitalized brand
  if (extracted.length === 0) {
    extracted.push(brand.charAt(0).toUpperCase() + brand.slice(1));
  }

  return extracted;
}

/**
 * Performs full 6-Step Domain Analysis Pipeline and saves to database.
 */
async function processDomainAnalysis(domainInput) {
  // --- STEP 1: Extract Brand, Keywords, Extension, and Industries ---
  const domainClean = domainInput
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .toLowerCase()
    .trim();

  const parts = domainClean.split(".");
  const brand = parts[0];
  const extension = parts[parts.length - 1];

  const keywords = extractKeywords(brand);

  // Combine patterns from brandInference and industryKeywords
  let industries = inferIndustries(brand);

  for (const category in industryKeywords) {
    const item = industryKeywords[category];
    item.keywords.forEach(kw => {
      if (brand.includes(kw.replace(/\s/g, ""))) {
        item.industries.forEach(ind => {
          if (!industries.includes(ind)) {
            industries.push(ind);
          }
        });
      }
    });
  }

  // Ensure some fallback default industries if none are matched
  if (industries.length === 0) {
    industries = ["Technology", "Software", "Artificial Intelligence", "Innovation"];
  }

  // Save or Find Domain in PostgreSQL
  let [domainRecord, created] = await Domain.findOrCreate({
    where: { domainName: domainClean },
    defaults: {
      brand,
      keywords,
      extension,
      industries
    }
  });

  // If not created newly, update fields just in case
  if (!created) {
    await domainRecord.update({ brand, keywords, extension, industries });
  }

  // --- STEP 2: Search database for related companies ---
  // We look up ALL companies in the system, then score their brand relevance
  const allCompanies = await Company.findAll();
  const matchedCompanies = [];

  for (const company of allCompanies) {
    let isMatch = false;

    // Check industry relevance
    const hasIndustryOverlap = company.industries.some(ind => industries.includes(ind));

    // Check brand/keyword resemblance
    const companyNameLower = company.name.toLowerCase();
    const companyWebsiteLower = company.website.toLowerCase();

    const matchesKeyword = keywords.some(kw =>
      companyNameLower.includes(kw.toLowerCase()) ||
      companyWebsiteLower.includes(kw.toLowerCase())
    );

    const matchesBrand = companyNameLower.includes(brand) || companyWebsiteLower.includes(brand);

    if (hasIndustryOverlap || matchesKeyword || matchesBrand) {
      matchedCompanies.push(company);
    }
  }

  const reports = [];

  // --- STEPS 3 to 6: Loop through matched companies ---
  for (const company of matchedCompanies) {
    // --- STEP 3: Collect latest posts & news from each company ---
    const companyPosts = await Post.findAll({
      where: { companyId: company.id }
    });

    const analyzedSignals = [];
    let rebrandingScore = 0;
    let productLaunchScore = 0;
    let fundingScore = 0;
    let growthScore = 0;
    let hiringScore = 0;

    // --- STEP 4: Analyze posts/news for buying signals and score them ---
    for (const post of companyPosts) {
      const analysisResult = await analyzePostWithAI(post.content, company.name);

      // Update the post with analyzed signals in the DB for persistence
      await post.update({
        detectedSignal: analysisResult.detectedSignal,
        signalScore: analysisResult.signalScore,
        signalKeywords: analysisResult.signalKeywords
      });

      analyzedSignals.push({
        id: post.id,
        source: post.source,
        title: post.title,
        content: post.content,
        url: post.url,
        publishedAt: post.publishedAt,
        detectedSignal: analysisResult.detectedSignal,
        signalScore: analysisResult.signalScore,
        signalKeywords: analysisResult.signalKeywords,
        analysis: analysisResult.analysis
      });

      // Accumulate signal category scores
      if (analysisResult.detectedSignal === "Rebranding") {
        rebrandingScore = Math.max(rebrandingScore, analysisResult.signalScore);
      } else if (analysisResult.detectedSignal === "Product Launch") {
        productLaunchScore = Math.max(productLaunchScore, analysisResult.signalScore);
      } else if (analysisResult.detectedSignal === "Funding") {
        fundingScore = Math.max(fundingScore, analysisResult.signalScore);
      } else if (analysisResult.detectedSignal === "Growth" || analysisResult.detectedSignal === "Acquisition") {
        growthScore = Math.max(growthScore, analysisResult.signalScore);
      } else if (analysisResult.detectedSignal === "Hiring") {
        hiringScore = Math.max(hiringScore, analysisResult.signalScore);
      }
    }

    // --- STEP 5: Calculate Buyer Score (0 to 100) ---
    // Factors: Brand similarity, Industry relevance, Growth, Funding, Branding activity, Product launches, Company size, Domain quality

    // 1. Brand similarity (Max 25 pts)
    let brandSimilarity = 0;
    const companyNameLower = company.name.toLowerCase();
    if (companyNameLower === brand) {
      brandSimilarity = 25;
    } else if (companyNameLower.includes(brand)) {
      brandSimilarity = 22;
    } else {
      // Partial keyword overlaps
      const matchesCount = keywords.filter(kw => companyNameLower.includes(kw.toLowerCase())).length;
      brandSimilarity = Math.min(matchesCount * 10, 20);
    }

    // 2. Industry Relevance (Max 15 pts)
    const overlapCount = company.industries.filter(ind => industries.includes(ind)).length;
    const industryRelevance = Math.min(overlapCount * 5, 15);

    // 3. Growth & Size (Max 15 pts)
    // Small startups (10-100 employees) are often high-intent buyers. Mid-market (100-500) also great.
    let growthSizeScore = 5;
    if (company.employees >= 10 && company.employees <= 100) {
      growthSizeScore = 15;
    } else if (company.employees > 100 && company.employees <= 500) {
      growthSizeScore = 12;
    } else if (company.employees > 500) {
      growthSizeScore = 8;
    }

    // 4. Funding (Max 15 pts)
    // VC backed with active seed / Series A / Series B are highest intent.
    let fundingFactor = 0;
    const fundingLower = company.funding.toLowerCase();
    if (fundingLower.includes("m") || fundingLower.includes("b") || fundingLower.includes("raised")) {
      fundingFactor = 15;
    } else if (fundingLower !== "n/a" && fundingLower !== "unknown") {
      fundingFactor = 10;
    }

    // 5. Branding Activity & Rebranding Signal (Max 15 pts)
    const brandingFactor = Math.round((rebrandingScore / 100) * 15);

    // 6. Product Launches & Tech growth Signals (Max 10 pts)
    const productLaunchFactor = Math.round((Math.max(productLaunchScore, growthScore) / 100) * 10);

    // 7. Domain Quality extension (Max 5 pts)
    let domainQuality = 2;
    if (["com", "ai", "io"].includes(extension)) {
      domainQuality = 5;
    } else if (["co", "net", "tech"].includes(extension)) {
      domainQuality = 4;
    }

    // Overall sum: 25 + 15 + 15 + 15 + 15 + 10 + 5 = 100 max
    const calculatedScore = Math.min(
      brandSimilarity + industryRelevance + growthSizeScore + fundingFactor + brandingFactor + productLaunchFactor + domainQuality,
      100
    );

    // Collect list of reasons for report
    const reasonList = [];
    if (brandSimilarity >= 20) reasonList.push(`Strong brand match with "${brand}"`);
    if (industryRelevance >= 10) reasonList.push(`High industry alignment (${company.industry})`);
    if (fundingFactor >= 15) reasonList.push(`Secured funding (${company.funding})`);
    if (growthSizeScore >= 12) reasonList.push(`Growth stage startup with ${company.employees} employees`);
    if (rebrandingScore > 50) reasonList.push(`Active brand/website rebranding signal (${rebrandingScore}%)`);
    if (productLaunchScore > 50) reasonList.push(`New product or platform launch activity (${productLaunchScore}%)`);

    if (reasonList.length === 0) {
      reasonList.push("Strategic brand protection and portfolio enhancement opportunity");
    }

    // --- STEP 6: Generate AI report with templates ---
    const aiReportResult = await generateAIReportWithAI({
      domainName: domainClean,
      brand,
      companyName: company.name,
      buyerScore: calculatedScore,
      factors: {
        brandSimilarity,
        industryRelevance,
        growthSizeScore,
        fundingFactor,
        brandingFactor,
        productLaunchFactor,
        domainQuality
      },
      reasonList
    });

    // Save or update Report in PostgreSQL
    let [reportRecord, rCreated] = await Report.findOrCreate({
      where: {
        domainId: domainRecord.id,
        companyId: company.id
      },
      defaults: {
        buyerScore: calculatedScore,
        reasoning: aiReportResult.reasoning,
        recommendation: aiReportResult.recommendation,
        suggestedEmail: aiReportResult.suggestedEmail,
        suggestedLinkedinMessage: aiReportResult.suggestedLinkedinMessage
      }
    });

    if (!rCreated) {
      await reportRecord.update({
        buyerScore: calculatedScore,
        reasoning: aiReportResult.reasoning,
        recommendation: aiReportResult.recommendation,
        suggestedEmail: aiReportResult.suggestedEmail,
        suggestedLinkedinMessage: aiReportResult.suggestedLinkedinMessage
      });
    }

    reports.push({
      companyId: company.id,
      companyName: company.name,
      website: company.website,
      industry: company.industry,
      country: company.country,
      employees: company.employees,
      funding: company.funding,
      ceo: company.ceo,
      linkedinUrl: company.linkedinUrl,
      buyerScore: calculatedScore,
      recommendation: aiReportResult.recommendation,
      reasoning: aiReportResult.reasoning,
      suggestedEmail: aiReportResult.suggestedEmail,
      suggestedLinkedinMessage: aiReportResult.suggestedLinkedinMessage,
      posts: analyzedSignals,
      scoreBreakdown: {
        brandSimilarity,
        industryRelevance,
        growthSizeScore,
        fundingFactor,
        brandingFactor,
        productLaunchFactor,
        domainQuality
      }
    });
  }

  // Sort reports by Buyer Score descending
  reports.sort((a, b) => b.buyerScore - a.buyerScore);

  return {
    id: domainRecord.id,
    domain: domainClean,
    brand,
    keywords,
    extension,
    industries,
    reports,
    analyzedAt: domainRecord.updatedAt
  };
}

module.exports = {
  processDomainAnalysis
};
