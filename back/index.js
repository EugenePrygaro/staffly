const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 4000;
app.use(express.json());
app.use(cors());
const { sequelize } = require("./models/association");


// маршрути
const companyRoutes = require("./routes/companyRoutes");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const shiftRoutes = require("./routes/shiftRoutes"); 
const workScheduleRoutes = require("./routes/workScheduleRoutes");
const requestRoutes = require("./routes/requestRoutes");
const reportRoutes = require('./routes/reportsRoutes');


app.use("/api/comp", companyRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/emp", employeeRoutes);
app.use("/api/shift", shiftRoutes); 
app.use("/api/schedule", workScheduleRoutes);
app.use("/api/requests", requestRoutes);
app.use('/api/reports', reportRoutes);


sequelize.sync()
    .then(() => console.log("База даних синхронізована"))
    .catch(err => console.error("Помилка при синхронізації БД:", err));

app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});
module.exports = app;
