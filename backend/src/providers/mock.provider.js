const CompanyProvider = require("./company.provider");

class MockProvider extends CompanyProvider {
  async searchCompanies(industries) {
    return [
      {
        name: "Microsoft",
        website: "https://www.microsoft.com",
        country: "United States",
        industries: [
          "Technology",
          "Artificial Intelligence",
          "Cloud Computing"
        ]
      },
      {
        name: "Google",
        website: "https://www.google.com",
        country: "United States",
        industries: [
          "Technology",
          "Artificial Intelligence"
        ]
      }
    ];
  }
}

module.exports = MockProvider;