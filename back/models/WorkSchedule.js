const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");


const WorkSchedule = sequelize.define("WorkSchedule", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    employee_id: { type: DataTypes.INTEGER, allowNull: false },
    day_of_week: { type: DataTypes.INTEGER, allowNull: false },
    is_working_day: { type: DataTypes.BOOLEAN, defaultValue: false },
    shiftStart: { type: DataTypes.TIME, allowNull: false },
    shiftEnd: { type: DataTypes.TIME, allowNull: false },
  }, {
    timestamps: false, // Вимикає автоматичне створення полів createdAt та updatedAt
    tableName: "workschedules", // Переконайтесь, що це правильна назва таблиці
  });


module.exports = WorkSchedule;