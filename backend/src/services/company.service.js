const MockProvider = require("../providers/mock.provider");

const provider = new MockProvider();

async function searchCompaniesByIndustry(industries) {
  const companies = await provider.searchCompanies(industries);

  return companies.filter(company =>
    company.industries.some(industry =>
      industries.includes(industry)
    )
  );
}

module.exports = {
  searchCompaniesByIndustry
};