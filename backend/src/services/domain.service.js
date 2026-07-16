const industryKeywords = require("../data/industryKeywords");
const { findCompanies } = require("./company.service");
function analyzeDomain(domain) {
  // Clean domain
  domain = domain
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .toLowerCase();

  const parts = domain.split(".");
  const brand = parts[0];
  const extension = parts[parts.length - 1];

  let detectedKeywords = [];
  let detectedIndustries = [];

  // Search the knowledge base
  for (const category in industryKeywords) {
    const item = industryKeywords[category];

    item.keywords.forEach(keyword => {
      if (brand.includes(keyword.replace(/\s/g, ""))) {
        detectedKeywords.push(keyword);

        item.industries.forEach(industry => {
          if (!detectedIndustries.includes(industry)) {
            detectedIndustries.push(industry);
          }
        });
      }
    });
  }
const companies = findCompanies(detectedIndustries);
  return {
  domain,
  brand,
  extension,
  keywords: detectedKeywords,
  industries: detectedIndustries,
  companies,
  status: "Analyzed successfully"
};
}

module.exports = {
  analyzeDomain
};