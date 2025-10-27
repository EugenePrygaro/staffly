const request = require("supertest");
const baseURL = "http://localhost:4000";

describe("Запити працівника API", () => {
  let createdRequestId;
  const testEmployeeId = 2;    
  const testCompanyId = 1;     

  const newRequestData = {
    employeeId: testEmployeeId,
    type: "vacation",          // Припустимо, є поле типу запиту
    startDate: "2025-06-01",
    endDate: "2025-06-05",
    status: "pending",
    reason: "Відпустка"
  };

  test("POST /api/requests - створення нового запиту", async () => {
    const res = await request(baseURL)
      .post("/api/requests")
      .send(newRequestData);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.employeeId).toBe(newRequestData.employeeId);
    createdRequestId = res.body.id;  // зберігаємо id для подальших тестів
  });

  test("GET /api/requests/:employeeId - отримання всіх запитів працівника", async () => {
    const res = await request(baseURL).get(`/api/requests/${testEmployeeId}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if(res.body.length > 0) {
      expect(res.body[0]).toHaveProperty("employeeId", testEmployeeId);
    }
  });

  test("PUT /api/requests/:id/status - оновлення статусу запиту", async () => {
    const newStatus = "approved";

    const res = await request(baseURL)
      .put(`/api/requests/${createdRequestId}/status`)
      .send({ status: newStatus });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Статус оновлено");
  });

  test("DELETE /api/requests/:id - видалення запиту", async () => {
    const res = await request(baseURL).delete(`/api/requests/${createdRequestId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Запит видалено");
  });

  test("GET /api/requests/latest/:companyId - отримати останні запити компанії", async () => {
    const res = await request(baseURL).get(`/api/requests/latest/${testCompanyId}?limit=5`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("requests");
    expect(Array.isArray(res.body.requests)).toBe(true);

    if (res.body.requests.length > 0) {
      const reqItem = res.body.requests[0];
      expect(reqItem).toHaveProperty("employee");
      expect(reqItem.employee).toHaveProperty("firstName");
      expect(reqItem.employee).toHaveProperty("lastName");
    }
  });
});
