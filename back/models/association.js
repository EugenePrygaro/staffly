const sequelize = require("../config/db");

// Імпортуємо моделі
const Companies = require("./Company");
const Employees = require("./Employee");
const WorkSchedule = require("./WorkSchedule.js");
const Request = require("./Request.js");
const { Shift }= require("./Shift.js");


// Компанія має багато працівників
Companies.hasMany(Employees, { foreignKey: "companyId" });
Employees.belongsTo(Companies, { foreignKey: "companyId" });

// Працівник має багато записів у графіку
Employees.hasMany(WorkSchedule, { foreignKey: "employee_id" });
WorkSchedule.belongsTo(Employees, { foreignKey: "employee_id" });

// Працівник має багато запитів
Employees.hasMany(Request, { foreignKey: "employeeId", as: "requests" });
Request.belongsTo(Employees, { foreignKey: "employeeId", as: "employee" });

// Shift належить до Employee
Shift.belongsTo(Employees, { foreignKey: 'employee_id' });

// Експортуємо всі моделі
module.exports = {
    sequelize,
    Companies,
    Employees,
    WorkSchedule,
    Request
};
