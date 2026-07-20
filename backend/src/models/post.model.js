const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Post = sequelize.define("Post", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  companyId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  source: {
    type: DataTypes.STRING, // "LinkedIn", "Company blog", "News", "Press releases", "X", "Product Hunt"
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  publishedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  // Buying signal properties, calculated in Step 4
  detectedSignal: {
    type: DataTypes.STRING, // e.g., "Product Launch", "Rebranding", "Funding", "Hiring"
    allowNull: true,
  },
  signalScore: {
    type: DataTypes.INTEGER, // 0 to 100
    defaultValue: 0,
  },
  signalKeywords: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
}, {
  timestamps: true,
});

module.exports = Post;
