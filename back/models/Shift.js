const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // Підключення до бази даних

const Shift = sequelize.define("Shift", {
    employee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    start_time: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    end_time: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    duration: {
        type: DataTypes.INTEGER, // Тривалість в хвилинах
        allowNull: true,
    }
}, {
    timestamps: false, // Вимикає автоматичне створення полів createdAt та updatedAt
    tableName: "shifts", // Назва таблиці в базі даних
});

module.exports = { Shift };
