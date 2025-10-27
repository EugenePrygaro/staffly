const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Companies = require("./Company");
const WorkSchedule = require("./WorkSchedule");

const Employees = sequelize.define("Employees", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    firstName: { type: DataTypes.STRING, allowNull: false },
    lastName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    companyId: { 
        type: DataTypes.INTEGER,
        references: { model: Companies, key: "id" }
    },
    position: { type: DataTypes.STRING, allowNull: false }
}, {
    tableName: "Employees",
    timestamps: false
});


module.exports = Employees;