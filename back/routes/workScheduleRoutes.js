// routes/workSchedule.js
const express = require("express");
const router = express.Router();
const WorkSchedule = require("../models/WorkSchedule");
const { Op } = require("sequelize");
const Employee = require("../models/Employee");

// Отримати графік для конкретного працівника
router.get("/:employeeId", async (req, res) => {
    const employeeId = parseInt(req.params.employeeId, 10); // Перетворення на ціле число
    try {
      const schedule = await WorkSchedule.findAll({
        where: { employee_id: employeeId },
      });
      res.status(200).json(schedule);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  

  router.get("/", async (req, res) => {
    try {
      const schedule = await WorkSchedule.findAll();
      res.status(200).json(schedule);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get("/today/:companyId", async (req, res) => {
    const companyId = req.params.companyId;
    const today = new Date().getDay(); // 0 - Sunday, 1 - Monday, ..., 6 - Saturday
  
    try {
      const schedules = await WorkSchedule.findAll({
        where: {
          day_of_week: today,
          is_working_day: true,
        },
        include: [
          {
            model: Employee,
            where: { companyId },
            attributes: ["firstName", "lastName"]
          }
        ]
      });
  
      res.json({ schedules });
    } catch (error) {
      console.error("Помилка при отриманні графіків:", error);
      res.status(500).json({ error: "Не вдалося завантажити графік змін." });
    }
  });

  router.put("/:employeeId", async (req, res) => {
    const employeeId = parseInt(req.params.employeeId, 10);
    const scheduleUpdates = req.body;
  
    try {
      // 🔐 Пропускаємо всі записи з нечисловим id
      for (const entry of scheduleUpdates) {
        if (!entry.id || isNaN(entry.id)) {
          console.warn(`Пропущено оновлення з некоректним id: ${entry.id}`);
          continue;
        }
  
        await WorkSchedule.update(
          {
            is_working_day: entry.is_working_day,
            shiftStart: entry.shiftStart,
            shiftEnd: entry.shiftEnd,
          },
          {
            where: {
              id: entry.id,
              employee_id: employeeId,
            },
          }
        );
      }
  
      res.status(200).json({ message: "Графік оновлено" });
    } catch (error) {
      console.error("Помилка оновлення графіка:", error);
      res.status(500).json({ error: "Помилка сервера при оновленні графіка" });
    }
  });

  router.post("/:employeeId", async (req, res) => {
    const employeeId = parseInt(req.params.employeeId, 10);
    const newSchedules = req.body;           // [{ day_of_week, is_working_day, shiftStart, shiftEnd }, …]
  
    try {
      const created = await WorkSchedule.bulkCreate(
        newSchedules.map(e => ({ ...e, employee_id: employeeId }))
      );
      res.status(201).json(created);          // повертаємо створені записи з реальними id
    } catch (err) {
      console.error("Помилка створення графіка:", err);
      res.status(500).json({ error: "Не вдалося створити графік" });
    }
  });
  
module.exports = router;
