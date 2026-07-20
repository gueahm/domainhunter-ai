const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Report = sequelize.define("Report", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  domainId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  companyId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  buyerScore: {
    type: DataTypes.INTEGER, // 0 to 100
    allowNull: false,
  },
  reasoning: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  recommendation: {
    type: DataTypes.STRING, // "Excellent buyer", "Strong buyer", "Moderate buyer", "Low buyer"
    allowNull: false,
  },
  suggestedEmail: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  suggestedLinkedinMessage: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Report;
