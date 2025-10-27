const express = require("express");
const router = express.Router();
const Employees = require("../models/Employee");
const bcrypt = require("bcrypt");

// Отримання списку всіх співробітників
router.get("/", async (req, res) => {
    try {
        const employees = await Employees.findAll();
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Отримання співробітника за id
router.get("/:id", async (req, res) => {
    try {
        const employee = await Employees.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: "Співробітника не знайдено" });
        }
        res.json(employee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Створення нового співробітника
router.post("/", async (req, res) => {
    try {
        const { firstName, lastName, email, password, companyId } = req.body;
        // За бажанням можна додати перевірку на існування компанії за companyId
        const newEmployee = await Employees.create({ firstName, lastName, email, password, companyId });
        res.status(201).json(newEmployee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Оновлення даних співробітника за id
router.put("/:id", async (req, res) => {
    try {
        const employee = await Employees.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: "Співробітника не знайдено" });
        }

        const { firstName, lastName, position } = req.body;

        // Оновлення лише дозволених полів
        await employee.update({ firstName, lastName, position });

        res.json(employee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Видалення співробітника за id
router.delete("/:id", async (req, res) => {
    try {
        const employee = await Employees.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: "Співробітника не знайдено" });
        }
        await employee.destroy();
        res.json({ message: "Співробітника видалено" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Реєстрація співробітника
router.post("/register", async (req, res) => {
    try {
        const { firstName, lastName, email, password, position, companyId } = req.body;

        // Перевірка, чи існує email
        const existingEmployee = await Employees.findOne({ where: { email } });
        if (existingEmployee) {
            return res.status(400).json({ error: "Email вже використовується" });
        }

        // Хешування пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        // Створення співробітника
        const newEmployee = await Employees.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            position,
            companyId
        });

        res.status(201).json({ message: "Співробітника зареєстровано", employee: newEmployee });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;