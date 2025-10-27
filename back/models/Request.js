const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Employees = require("./Employee");

const Requests = sequelize.define("Requests", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Employees, key: "id" },
  },
  type: {
    type: DataTypes.ENUM('vacation', 'sick_leave', 'day_off', 'schedule_change', 'other'),   
    allowNull: false,
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("pending", "approved", "rejected"),
    allowNull: false,
    defaultValue: "pending",
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  tableName: "Requests",
  timestamps: true,
});

module.exports = Requests;