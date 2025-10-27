const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Companies = sequelize.define("Companies", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    managerName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    plan: { 
        type: DataTypes.ENUM("free", "standard", "business"), 
        allowNull: false, 
        defaultValue: "free",
        validate: {
            isIn: [["free", "standard", "business"]]
        }
    }
}, {
    tableName: "Companies",
    timestamps: false
});

module.exports = Companies;
