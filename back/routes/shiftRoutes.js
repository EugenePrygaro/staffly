const express = require("express");
const router = express.Router();
const { Shift } = require("../models/Shift");
const { Op } = require("sequelize");
const db = require("../config/db");;
const Employee = require("../models/Employee");
const WorkSchedule = require("../models/WorkSchedule");

router.get("/", async (req, res) => {
    try {
        const shifts = await Shift.findAll();
        res.status(200).json(shifts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete("/:id", async (req, res) => {
  try {
    const shift = await Shift.findByPk(req.params.id);

    if (!shift) {
      return res.status(404).json({ error: "Зміну не знайдено" });
    }

    await shift.destroy();
    res.json({ message: "Зміну скасовано (видалено)" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:employeeId", async (req, res) => {
  const { employeeId } = req.params;

  try {
    const shifts = await Shift.findAll({
      where: { employee_id: employeeId },
      order: [['start_time', 'DESC']]
    });

    if (!shifts || shifts.length === 0) {
      return res.status(404).json({ message: "Зміни працівника не знайдені" });
    }

    res.status(200).json(shifts);
  } catch (err) {
    console.error("Помилка при отриманні змін працівника:", err);
    res.status(500).json({ error: err.message });
  }
});

// Початок зміни
router.post("/start", async (req, res) => {
    try {
        const { employee_id, start_time } = req.body;

        // Створюємо нову зміну
        const shift = await Shift.create({
            employee_id,
            start_time,
        });

        // Повертаємо shift_id
        res.status(200).json({ shift_id: shift.id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Завершення зміни
router.post("/end", async (req, res) => {
    try {
        const { shift_id } = req.body;

        // Знаходимо зміну за ID
        const shift = await Shift.findByPk(shift_id);
        if (!shift) {
            return res.status(404).json({ error: "Зміна не знайдена" });
        }

        // Обчислюємо тривалість зміни в хвилинах
        const endTime = new Date();
        const duration = Math.floor((endTime - new Date(shift.start_time)) / 60000);

        // Оновлюємо зміну
        shift.end_time = endTime;
        shift.duration = duration;
        await shift.save();

        res.status(200).json({ message: "Зміна завершена", shift });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/weekly-hours/:employeeId", async (req, res) => {
    const { employeeId } = req.params;

    // Отримуємо початок поточного тижня (понеділок)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7)); // понеділок
    startOfWeek.setHours(0, 0, 0, 0);

    try {
        const shifts = await Shift.findAll({
            where: {
                employee_id: employeeId,
                start_time: {
                    [Op.gte]: startOfWeek
                }
            }
        });

        const totalMinutes = shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0);
        const totalHours = Math.floor(totalMinutes / 60);

        res.status(200).json({ hoursThisWeek: totalHours });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/weekly-hours/company/:companyId", async (req, res) => {
    const { companyId } = req.params;

    // Отримуємо початок поточного тижня (понеділок)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7)); // понеділок
    startOfWeek.setHours(0, 0, 0, 0);

    try {
        // Отримуємо список працівників компанії
        const employees = await Employee.findAll({
            where: { companyId }
        });

        // Підраховуємо відпрацьовані години для всіх працівників
        let totalMinutes = 0;
        for (let employee of employees) {
            const shifts = await Shift.findAll({
                where: {
                    employee_id: employee.id,
                    start_time: {
                        [Op.gte]: startOfWeek
                    }
                }
            });

            // Додаємо відпрацьовані хвилини для кожного працівника
            totalMinutes += shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0);
        }

        const totalHours = Math.floor(totalMinutes / 60);

        res.status(200).json({ totalWeeklyHours: totalHours });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ error: err.message });
    }
});

router.get("/active-workers/:companyId", async (req, res) => {
    const companyId = req.params.companyId;
    if (!companyId) {
      return res.status(400).json({ error: "companyId не вказано" });
    }
    
    try {
      const [results] = await db.query(`
        SELECT COUNT(DISTINCT s.employee_id) AS count
        FROM shifts s
        JOIN employees e ON s.employee_id = e.id
        WHERE s.end_time IS NULL AND e.companyId = ?
      `, {
        replacements: [companyId],
        type: db.QueryTypes.SELECT // важливо для SELECT-запитів
      });
      res.json({ activeWorkers: results.count });
    } catch (error) {
      console.error("Помилка при отриманні кількості активних працівників:", error);
      res.status(500).json({ error: "Помилка сервера" });
    }
  });
  


  router.get("/today/:companyId", async (req, res) => {
    const companyId = req.params.companyId;
    const today = new Date().getDay(); // 0 - Sunday, 1 - Monday, ..., 6 - Saturday
  
    try {
      const employees = await Employee.findAll({
        where: { companyId },
        attributes: ["id", "firstName", "lastName"],
        include: [
          {
            model: WorkSchedule,
            where: { day_of_week: today },
            required: false, // навіть якщо немає графіку
            attributes: ["is_working_day", "shiftStart", "shiftEnd"]
          }
        ]
      });
  
      res.json({ employees });
    } catch (error) {
      console.error("Помилка при отриманні графіків:", error);
      res.status(500).json({ error: "Не вдалося завантажити графік змін." });
    }
  });

    // 🕐 Отримати початок поточного дня
    function getStartOfToday() {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    }
  
  router.get("/lateness/company/:companyId/today", async (req, res) => {
    const { companyId } = req.params;
  
    try {
      // Отримуємо всіх працівників компанії з їхнім графіком
      const employees = await Employee.findAll({
        where: { companyId },
        include: [
          {
            model: WorkSchedule,
            attributes: ["day_of_week", "is_working_day", "shiftStart"],
          },
        ],
      });
  
      const scheduleMap = {};
      employees.forEach((emp) => {
        const mapByDay = {};
        emp.WorkSchedules.forEach((ws) => {
          mapByDay[ws.day_of_week] = ws.is_working_day ? ws.shiftStart : null;
        });
        scheduleMap[emp.id] = mapByDay;
      });
  
      const today = getStartOfToday();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
  
      // Отримуємо зміни за сьогодні
      const shifts = await Shift.findAll({
        where: {
          start_time: {
            [Op.gte]: today,
            [Op.lt]: tomorrow,
          },
          employee_id: { [Op.in]: Object.keys(scheduleMap) },
        },
        attributes: ["employee_id", "start_time"],
      });
  
      let lateCount = 0;
      const dow = today.getDay(); // День тижня
  
      shifts.forEach((shift) => {
        const empSched = scheduleMap[shift.employee_id] || {};
        const schedTimeStr = empSched[dow];
        if (!schedTimeStr) return;
  
        const [h, m, s] = schedTimeStr.split(":").map(Number);
        const scheduled = new Date(shift.start_time);
        scheduled.setHours(h, m, s || 0, 0);
  
        const actualStart = new Date(shift.start_time);
        if (actualStart > scheduled) {
          lateCount++;
        }
      });
  
      res.status(200).json({ lateToday: lateCount });
  
    } catch (err) {
      console.error("❌ Помилка при підрахунку запізнень за день:", err);
      res.status(500).json({ error: "Не вдалося отримати дані запізнень за день" });
    }
  });
  
module.exports = router;