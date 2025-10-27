const express = require("express");
const router = express.Router();
const Companies = require("../models/Company");
const bcrypt = require("bcrypt");

// Отримання списку всіх компаній
router.get("/", async (req, res) => {
    try {
        const companies = await Companies.findAll();
        res.json(companies);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Отримання компанії за id
router.get("/:id", async (req, res) => {
    try {
        const company = await Companies.findByPk(req.params.id);
        if (!company) {
            return res.status(404).json({ error: "Компанію не знайдено" });
        }
        res.json(company);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Створення нової компанії
router.post("/", async (req, res) => {
    try {
        const { name, managerName, email, password } = req.body;
        const newCompany = await Companies.create({ name, managerName, email, password });
        res.status(201).json(newCompany);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Оновлення даних компанії за id
router.put("/:id", async (req, res) => {
    try {
        const company = await Companies.findByPk(req.params.id);
        if (!company) {
            return res.status(404).json({ error: "Компанію не знайдено" });
        }
        const { name, managerName, email, password } = req.body;
        await company.update({ name, managerName, email, password });
        res.json(company);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Видалення компанії за id
router.delete("/:id", async (req, res) => {
    try {
        const company = await Companies.findByPk(req.params.id);
        if (!company) {
            return res.status(404).json({ error: "Компанію не знайдено" });
        }
        await company.destroy();
        res.json({ message: "Компанію видалено" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Маршрут для реєстрації компанії
router.post("/register", async (req, res) => {
    try {
        const { name, managerName, email, password } = req.body;

        // Перевірка, чи компанія з таким email вже існує
        const existingCompany = await Companies.findOne({ where: { email } });
        if (existingCompany) {
            return res.status(400).json({ error: "Компанія з таким email вже існує" });
        }

        // Хешування пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        // Створення нової компанії
        const newCompany = await Companies.create({ 
            name, 
            managerName, 
            email, 
            password: hashedPassword 
        });     

        res.status(201).json({ message: "Компанію успішно зареєстровано", company: newCompany });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;