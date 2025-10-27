const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const Employee  = require("../models/Employee");
const { Op } = require("sequelize");

// Створити новий запит
router.post("/", async (req, res) => {
  try {
    const newRequest = await Request.create(req.body);
    res.status(201).json(newRequest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка при створенні запиту", error });
  }
});

// Отримати всі запити певного працівника
router.get("/:employeeId", async (req, res) => {
  try {
    const requests = await Request.findAll({
      where: { employeeId: req.params.employeeId },
      order: [["createdAt", "DESC"]]
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Помилка при отриманні запитів", error });
  }
});

// Оновити статус запиту (схвалити / відхилити)
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Request.update(
      { status },
      { where: { id: req.params.id } }
    );
    res.json({ message: "Статус оновлено", updated });
  } catch (error) {
    res.status(500).json({ message: "Помилка при оновленні статусу", error });
  }
});

// Видалити запит (опціонально)
router.delete("/:id", async (req, res) => {
  try {
    await Request.destroy({ where: { id: req.params.id } });
    res.json({ message: "Запит видалено" });
  } catch (error) {
    res.status(500).json({ message: "Помилка при видаленні запиту", error });
  }
});

// повернути останні N запитів компанії (default 10)
router.get("/latest/:companyId", async (req, res) => {
  const companyId = req.params.companyId;
  const limit     = Number(req.query.limit) || 10; // /latest/1?limit=5

  try {
    // 1. знайти всіх employee.id цієї компанії
    const employees = await Employee.findAll({
      attributes: ["id"],
      where: { companyId: companyId }
    });

    const employeeIds = employees.map((e) => e.id);

    // 2. забрати заявки цих працівників, нові → старі
    const requests = await Request.findAll({
      where: { employeeId: { [Op.in]: employeeIds } },
      order: [["createdAt", "DESC"]],
      limit,
      include: [
        {
          model: Employee,
          as: "employee", // ← збігається з асоціацією
          attributes: ["firstName", "lastName"]
        }
      ]
    });

    res.json({ requests });
  } catch (err) {
    console.error("Помилка при отриманні запитів:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;