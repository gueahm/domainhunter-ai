const { Op } = require("sequelize");
const Company = require("../models/company.model");
const Post = require("../models/post.model");

async function searchCompaniesByIndustry(industries) {
  // Query companies that have industry overlap from our database
  const companies = await Company.findAll({
    include: [Post]
  });

  return companies.filter(company =>
    company.industries.some(industry =>
      industries.includes(industry)
    )
  );
}

module.exports = {
  searchCompaniesByIndustry
};
