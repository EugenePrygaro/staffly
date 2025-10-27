const request = require("supertest");
const baseURL = "http://localhost:4000";

describe("API Зміни (Shifts)", () => {
  let createdShiftId;
  const testEmployeeId = 2; // Вкажи існуючий employeeId
  const testCompanyId = 1;  // Вкажи існуючий companyId

  test("GET /api/shift - отримати всі зміни", async () => {
    const res = await request(baseURL).get("/api/shift");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("POST /api/shift/start - початок зміни", async () => {
    const startData = {
      employee_id: testEmployeeId,
      start_time: new Date().toISOString()
    };

    const res = await request(baseURL)
      .post("/api/shift/start")
      .send(startData);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("shift_id");
    createdShiftId = res.body.shift_id;
  });

  test("GET /api/shift/:employeeId - отримати всі зміни працівника", async () => {
    const res = await request(baseURL).get(`/api/shift/${testEmployeeId}`);
    if(res.statusCode === 404) {
      expect(res.body).toHaveProperty("message", "Зміни працівника не знайдені");
    } else {
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    }
  });

  test("POST /api/shift/end - завершення зміни", async () => {
    const res = await request(baseURL)
      .post("/api/shift/end")
      .send({ shift_id: createdShiftId });

    expect([200, 404]).toContain(res.statusCode);
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty("message", "Зміна завершена");
      expect(res.body).toHaveProperty("shift");
      expect(res.body.shift).toHaveProperty("id", createdShiftId);
    } else {
      expect(res.body).toHaveProperty("error", "Зміна не знайдена");
    }
  });

  test("GET /api/shift/weekly-hours/:employeeId - відпрацьовані години за тиждень працівника", async () => {
    const res = await request(baseURL).get(`/api/shift/weekly-hours/${testEmployeeId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("hoursThisWeek");
    expect(typeof res.body.hoursThisWeek).toBe("number");
  });

  test("GET /api/shift/weekly-hours/company/:companyId - загальні відпрацьовані години компанії", async () => {
    const res = await request(baseURL).get(`/api/shift/weekly-hours/company/${testCompanyId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("totalWeeklyHours");
    expect(typeof res.body.totalWeeklyHours).toBe("number");
  });

  test("GET /api/shift/active-workers/:companyId - кількість активних працівників", async () => {
    const res = await request(baseURL).get(`/api/shift/active-workers/${testCompanyId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("activeWorkers");
    expect(typeof res.body.activeWorkers).toBe("number");
  });

  test("GET /api/shift/today/:companyId - список працівників з графіком на сьогодні", async () => {
    const res = await request(baseURL).get(`/api/shift/today/${testCompanyId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("employees");
    expect(Array.isArray(res.body.employees)).toBe(true);
  });

  test("GET /api/shift/lateness/company/:companyId/today - кількість запізнень сьогодні", async () => {
    const res = await request(baseURL).get(`/api/shift/lateness/company/${testCompanyId}/today`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("lateToday");
    expect(typeof res.body.lateToday).toBe("number");
  });

  test("DELETE /api/shift/:id - видалення зміни", async () => {
    // Виконуємо видалення створеної зміни (якщо є)
    if (!createdShiftId) {
      return;
    }

    const res = await request(baseURL).delete(`/api/shift/${createdShiftId}`);
    expect([200, 404]).toContain(res.statusCode);
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty("message", "Зміну скасовано (видалено)");
    } else {
      expect(res.body).toHaveProperty("error", "Зміну не знайдено");
    }
  });
});
