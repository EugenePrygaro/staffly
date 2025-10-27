const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Companies = require("../models/Company");
const Employees = require("../models/Employee");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET; // зберігайте в .env

// Єдиний маршрут логіну для компаній та співробітників
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        // Спочатку шукаємо компанію
        let user = await Companies.findOne({ where: { email } });
        let role = "company";

        // Якщо компанія не знайдена, шукаємо співробітника
        if (!user) {
            user = await Employees.findOne({ where: { email } });
            role = "employee";
        }

        // Якщо користувача не знайдено взагалі
        if (!user) {
            return res.status(404).json({ error: "Користувача не знайдено" });
        }

        // Перевірка пароля
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Невірний пароль" });
        }

        // Створення JWT-токену з інформацією про користувача та його роль
        const token = jwt.sign({ id: user.id, role }, JWT_SECRET, { expiresIn: "1h" });

        if (role === "company") {
            const { managerName, plan, id } = user.get(); 
            return res.json({ token, role, managerName, plan, id });
        }

        else if (role === "employee") { 
            const { firstName,lastName,position,id } = user.get(); 
            return res.json({ token, role, firstName, lastName,position,id });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;