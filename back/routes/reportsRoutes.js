const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Employee = require('../models/Employee');
const { Shift } = require('../models/Shift');
const WorkSchedule = require('../models/WorkSchedule');
const { fn, col, literal } = require('sequelize');

// 📅 Поточний понеділок (початок тижня)
function getStartOfWeek() {
    const date = new Date();
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    date.setHours(0, 0, 0, 0);
    return date;
}

// 📅 Початок поточного місяця
function getStartOfMonth() {
    const date = new Date();
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
    return date;
}

// 📅 Початок поточного року
function getStartOfYear() {
    const date = new Date();
    date.setMonth(0, 1); // січень, 1-ше число
    date.setHours(0, 0, 0, 0);
    return date;
}

// ✳️ Універсальна логіка підрахунку годин
async function calculateTotalHours(companyId, startDate) {
    const employees = await Employee.findAll({
        where: { companyId }
    });

    let totalMinutes = 0;

    for (let employee of employees) {
        const shifts = await Shift.findAll({
            where: {
                employee_id: employee.id,
                start_time: {
                    [Op.gte]: startDate
                }
            }
        });

        totalMinutes += shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0);
    }

    return Math.floor(totalMinutes / 60); // перетворення в години
}

// ✅ Звіт за тиждень години
router.get("/weekly-hours/company/:companyId", async (req, res) => {
    try {
        const totalHours = await calculateTotalHours(req.params.companyId, getStartOfWeek());
        res.status(200).json({ totalWeeklyHours: totalHours });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ✅ Звіт за місяць години
router.get("/monthly-hours/company/:companyId", async (req, res) => {
    try {
        const totalHours = await calculateTotalHours(req.params.companyId, getStartOfMonth());
        res.status(200).json({ totalMonthlyHours: totalHours });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// ✅ Звіт за рік, години
router.get("/yearly-hours/company/:companyId", async (req, res) => {
    try {
        const totalHours = await calculateTotalHours(req.params.companyId, getStartOfYear());
        res.status(200).json({ totalYearlyHours: totalHours });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get("/lateness/company/:companyId", async (req, res) => {
    const { companyId } = req.params;
    const yearStart = getStartOfYear();
    const monthStart = getStartOfMonth();
    const weekStart = getStartOfWeek();
    try {
      // 1️⃣ Забираємо всіх працівників компанії та їхній графік
      const employees = await Employee.findAll({
        where: { companyId },
        include: [
          {
            model: WorkSchedule,
            attributes: ["day_of_week", "is_working_day", "shiftStart"],
          },
        ],
      });
  
      // Перетворюємо графік у швидкий lookup: { empId: { day: "HH:MM:SS" | null } }
      const scheduleMap = {};
      employees.forEach((emp) => {
        const mapByDay = {};
        emp.WorkSchedules.forEach((ws) => {
          mapByDay[ws.day_of_week] = ws.is_working_day ? ws.shiftStart : null;
        });
        scheduleMap[emp.id] = mapByDay;
      });
  
      // 2️⃣ Беремо всі зміни потрібного періоду (рік вперед, щоб одразу порахувати усе)
      const shifts = await Shift.findAll({
        where: {
          start_time: { [Op.gte]: yearStart },
          employee_id: { [Op.in]: Object.keys(scheduleMap) },
        },
        attributes: ["employee_id", "start_time"],
      });
  
      // 3️⃣ Рахуємо запізнення
      let lateYear = 0,
        lateMonth = 0,
        lateWeek = 0;
  
      shifts.forEach((shift) => {
        const empSched = scheduleMap[shift.employee_id] || {};
        const start = new Date(shift.start_time);
        const dow = start.getDay() === 0 ? 7 : start.getDay();
  
        const schedTimeStr = empSched[dow];
        if (!schedTimeStr) return; // вихідний або немає графіка
  
        // Формуємо очікуваний час (додаємо дату зміни + shiftStart TIME)
        const [h, m, s] = schedTimeStr.split(":").map(Number);
        const scheduled = new Date(start);
        scheduled.setHours(h, m, s || 0, 0);
  
        if (start > scheduled) {
          lateYear++;
          if (start >= monthStart) lateMonth++;
          if (start >= weekStart) lateWeek++;
        }
      });
  
      res.json({
        lateWeekly: lateWeek,
        lateMonthly: lateMonth,
        lateYearly: lateYear,
      });
    } catch (err) {
      console.error("Помилка при підрахунку запізнень:", err);
      res.status(500).json({ error: "Не вдалося сформувати звіт про запізнення" });
    }
  });

  router.get("/shifts-history/company/:companyId", async (req, res) => {
    try {
      const { companyId } = req.params;
  
      // Отримуємо список працівників компанії
      const employees = await Employee.findAll({
        where: { companyId },
        attributes: ["id", "firstName", "lastName"]
      });
  
      const employeeMap = {};
      const employeeIds = employees.map(e => {
        employeeMap[e.id] = `${e.firstName} ${e.lastName}`;
        return e.id;
      });
  
      const shifts = await Shift.findAll({
        where: { employee_id: { [Op.in]: employeeIds } },
        order: [["start_time", "DESC"]],
      });
  
      const result = shifts.map(shift => ({
        fullName: employeeMap[shift.employee_id] || "—",
        start_time: shift.start_time,
        end_time: shift.end_time,
        duration: shift.duration,
      }));
  
      res.status(200).json(result);
    } catch (err) {
      console.error("Помилка при отриманні архіву змін:", err);
      res.status(500).json({ error: "Не вдалося отримати архів змін" });
    }
  });
  

  router.get('/activity/company/:companyId/period/:period', async (req, res) => {
    const { companyId, period } = req.params;

    // Визначаємо початок періоду
    let startDate;
    if (period === 'week') startDate = getStartOfWeek();
    else if (period === 'month') startDate = getStartOfMonth();
    else if (period === 'year') startDate = getStartOfYear();
    else return res.status(400).json({ error: "Неправильний період. Використовуйте 'week', 'month' або 'year'." });

    try {
        // Беремо працівників компанії
        const employees = await Employee.findAll({
            where: { companyId },
            attributes: ['id', 'firstName', 'lastName'], // додавай потрібні поля
            raw: true,
        });

        // ID працівників
        const employeeIds = employees.map(e => e.id);

        // Беремо зміни за період
        const shifts = await Shift.findAll({
            where: {
                employee_id: { [Op.in]: employeeIds },
                start_time: { [Op.gte]: startDate }
            },
            attributes: [
                'employee_id',
                [fn('COUNT', col('id')), 'shiftsCount'],
                [fn('AVG', col('duration')), 'avgDuration'],
                // Кількість днів, у які працівник працював (distinct дат)
                [fn('COUNT', literal('DISTINCT DATE(start_time)')), 'workDaysCount']
            ],
            group: ['employee_id'],
            raw: true,
        });

        // Формуємо результат, з'єднуючи працівників із їх звітними даними
        const result = employees.map(emp => {
            const empData = shifts.find(s => s.employee_id === emp.id) || {};
            return {
                employeeId: emp.id,
                employeeFirstName: emp.firstName,
                employeeLastName: emp.lastName,
                shiftsCount: parseInt(empData.shiftsCount) || 0,
                avgDuration: empData.avgDuration ? parseFloat(empData.avgDuration).toFixed(2) : "0.00",
                workDaysCount: parseInt(empData.workDaysCount) || 0
            };
        });

        res.json(result);

    } catch (error) {
        console.error("Помилка при отриманні звіту активності:", error);
        res.status(500).json({ error: "Внутрішня помилка сервера" });
    }
});
module.exports = router;