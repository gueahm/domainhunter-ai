const sequelize = require("./database");
const Domain = require("../models/domain.model");
const Company = require("../models/company.model");
const Post = require("../models/post.model");
const Report = require("../models/report.model");

// Define Associations
Domain.hasMany(Report, { foreignKey: "domainId", onDelete: "CASCADE" });
Report.belongsTo(Domain, { foreignKey: "domainId" });

Company.hasMany(Report, { foreignKey: "companyId", onDelete: "CASCADE" });
Report.belongsTo(Company, { foreignKey: "companyId" });

Company.hasMany(Post, { foreignKey: "companyId", onDelete: "CASCADE" });
Post.belongsTo(Company, { foreignKey: "companyId" });

const mockCompanies = [
  // AI, Tech, Software, Innovation category
  {
    name: "Originalis AI",
    website: "https://originalis.ai",
    industry: "Artificial Intelligence",
    industries: ["Artificial Intelligence", "AI Software", "Technology", "Innovation"],
    country: "United States",
    employees: 45,
    funding: "$8.5M",
    ceo: "Sarah Jenkins",
    linkedinUrl: "https://linkedin.com/company/originalis-ai",
    isMock: true,
    posts: [
      {
        source: "LinkedIn",
        title: "Announcing Originalis AI",
        content: "We are thrilled to officially introduce Originalis AI! Today we are launching our private beta for the next generation of generative brand asset protection. Powered by neural networks, we aim to prevent copycat designs.",
        detectedSignal: "Product Launch",
        signalScore: 92,
        signalKeywords: ["introduce", "launching", "private beta"]
      },
      {
        source: "News",
        title: "Originalis AI raises $8.5M Seed Round",
        content: "Originalis AI has successfully secured $8.5M in seed funding led by Vertex Ventures to scale up their deep learning research and expand hiring for software engineering and machine learning roles.",
        detectedSignal: "Funding",
        signalScore: 95,
        signalKeywords: ["secured", "funding", "seed funding", "hiring"]
      },
      {
        source: "Company blog",
        title: "Our Transition to Ori: Brand Refresh",
        content: "As we grow our ecosystem, we are introducing a new brand refresh. Our team is working on a major website redesign and a possible domain change to simplify our brand identity from Originalis to Ori or Orinext.",
        detectedSignal: "Rebranding",
        signalScore: 98,
        signalKeywords: ["brand refresh", "website redesign", "domain change", "rebranding"]
      }
    ]
  },
  {
    name: "Nexis Tech",
    website: "https://nexis.tech",
    industry: "Technology",
    industries: ["Technology", "Software", "Innovation", "Cloud Computing"],
    country: "Canada",
    employees: 120,
    funding: "$24M",
    ceo: "Robert Chen",
    linkedinUrl: "https://linkedin.com/company/nexis-tech",
    isMock: true,
    posts: [
      {
        source: "X",
        title: "Sneak Peek: Next SaaS Platform",
        content: "We're gearing up for a massive expansion! A brand new AI platform is launching soon. Get early access to the Next SaaS beta now by signing up on our homepage.",
        detectedSignal: "Product Launch",
        signalScore: 88,
        signalKeywords: ["launching", "early access", "beta"]
      }
    ]
  },
  {
    name: "OriHealth Solutions",
    website: "https://orihealth.com",
    industry: "Healthcare",
    industries: ["Healthcare", "Medical Devices", "Biotechnology"],
    country: "United States",
    employees: 80,
    funding: "$15M",
    ceo: "Dr. Amanda Ross",
    linkedinUrl: "https://linkedin.com/company/orihealth",
    isMock: true,
    posts: [
      {
        source: "Press releases",
        title: "OriHealth announces acquisition",
        content: "OriHealth Solutions today finalized a strategic merger and acquisition with BioNext Diagnostics. This acquisition expands our combined footprint in smart digital therapeutic health tracking.",
        detectedSignal: "Acquisition",
        signalScore: 90,
        signalKeywords: ["acquisition", "merger", "announces"]
      }
    ]
  },
  // FinTech, Finance
  {
    name: "OriPay",
    website: "https://oripay.io",
    industry: "FinTech",
    industries: ["FinTech", "Finance", "SaaS"],
    country: "United Kingdom",
    employees: 60,
    funding: "$11M",
    ceo: "Marcus Sterling",
    linkedinUrl: "https://linkedin.com/company/oripay",
    isMock: true,
    posts: [
      {
        source: "Product Hunt",
        title: "OriPay 2.0 Launch",
        content: "Introducing OriPay 2.0 - checkout flows redesigned for global SaaS platforms. Rebranding our complete merchant dashboard with high speed neural payment verification.",
        detectedSignal: "Rebranding",
        signalScore: 85,
        signalKeywords: ["introducing", "launch", "rebranding"]
      }
    ]
  },
  // Renewable Energy, Solar
  {
    name: "GreenOri Energy",
    website: "https://greenori.com",
    industry: "Renewable Energy",
    industries: ["Renewable Energy", "Solar Energy", "Sustainability"],
    country: "Germany",
    employees: 35,
    funding: "$5M",
    ceo: "Dieter Brandt",
    linkedinUrl: "https://linkedin.com/company/greenori",
    isMock: true,
    posts: [
      {
        source: "Company blog",
        title: "Expanding to solar grids",
        content: "GreenOri is planning massive hiring and expansion across Europe. Introducing our new smart eco battery tech in late 2025.",
        detectedSignal: "Hiring",
        signalScore: 80,
        signalKeywords: ["hiring", "expansion", "introducing"]
      }
    ]
  }
];

async function syncAndSeed() {
  try {
    console.log("🔄 Authenticating database connection...");
    await sequelize.authenticate();
    console.log("✅ Connection established successfully.");

    console.log("🔄 Syncing database tables...");
    await sequelize.sync({ force: true });
    console.log("✅ Models synchronized successfully.");

    console.log("🔄 Seeding database with realistic companies and posts...");
    for (const companyData of mockCompanies) {
      const { posts, ...cFields } = companyData;
      const company = await Company.create(cFields);

      if (posts && posts.length > 0) {
        for (const postData of posts) {
          await Post.create({
            companyId: company.id,
            ...postData
          });
        }
      }
    }

    console.log("🎉 Database synchronization and seeding complete!");
  } catch (error) {
    console.error("❌ Database sync or seeding failed:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  syncAndSeed().then(() => {
    process.exit(0);
  });
}

module.exports = {
  sequelize,
  Domain,
  Company,
  Post,
  Report,
  syncAndSeed
};
