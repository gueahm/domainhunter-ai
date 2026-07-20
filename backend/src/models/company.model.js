const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Company = sequelize.define("Company", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  website: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  industries: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  country: {
    type: DataTypes.STRING,
    defaultValue: "United States",
  },
  employees: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  funding: {
    type: DataTypes.STRING, // e.g., "$12M"
    defaultValue: "N/A",
  },
  ceo: {
    type: DataTypes.STRING,
    defaultValue: "Unknown",
  },
  linkedinUrl: {
    type: DataTypes.STRING,
    defaultValue: "",
  },
  isMock: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,
});

module.exports = Company;
