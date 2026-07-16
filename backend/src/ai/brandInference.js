const patterns = [
  {
    words: ["next", "nova", "future"],
    industries: [
      "Technology",
      "Innovation",
      "Artificial Intelligence",
      "Cloud"
    ]
  },

  {
    words: ["med", "bio", "health"],
    industries: [
      "Healthcare",
      "Medical",
      "Biotechnology"
    ]
  },

  {
    words: ["green", "eco", "solar"],
    industries: [
      "Renewable Energy",
      "Sustainability"
    ]
  },

  {
    words: ["fin", "pay", "bank"],
    industries: [
      "FinTech",
      "Finance"
    ]
  }
];

function inferIndustries(brand) {

  const industries = [];

  patterns.forEach(pattern => {

    pattern.words.forEach(word => {

      if (brand.includes(word)) {

        pattern.industries.forEach(industry => {

          if (!industries.includes(industry)) {
            industries.push(industry);
          }

        });

      }

    });

  });

  return industries;

}

module.exports = {
  inferIndustries
};