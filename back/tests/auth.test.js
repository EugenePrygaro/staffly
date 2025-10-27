const request = require("supertest");

describe("WorkSchedule API (live server)", () => {
  const baseURL = "http://localhost:4000";
  const testEmployeeId = 2; 

  const newScheduleEntries = [
    {
      day_of_week: 1,
      is_working_day: true,
      shiftStart: "09:00:00",
      shiftEnd: "18:00:00"
    },
    {
      day_of_week: 2,
      is_working_day: false,
      shiftStart: "00:00:00",
      shiftEnd: "00:00:00"
    }
  ];

  let createdEntriesIds = [];

  // Після всіх тестів чистимо створені записи
  afterAll(async () => {
    for (const id of createdEntriesIds) {
      await request(baseURL).delete(`/api/schedule/entry/${id}`); // припустимо, що є такий маршрут видалення
    }
  });

  test("GET /api/schedule/:employeeId - отримати графік працівника", async () => {
    const res = await request(baseURL).get(`/api/schedule/${testEmployeeId}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("POST /api/schedule/:employeeId - створити новий графік", async () => {
    const res = await request(baseURL)
      .post(`/api/schedule/${testEmployeeId}`)
      .send(newScheduleEntries);

    expect(res.statusCode).toBe(201);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(newScheduleEntries.length);

    createdEntriesIds = res.body.map(entry => entry.id);
  });

  test("PUT /api/schedule/:employeeId - оновити графік", async () => {
    if (createdEntriesIds.length === 0) {
      // Якщо нічого не створили раніше — створимо зараз для оновлення
      const created = await request(baseURL)
        .post(`/api/schedule/${testEmployeeId}`)
        .send(newScheduleEntries);
      createdEntriesIds = created.body.map(entry => entry.id);
    }

    const updates = createdEntriesIds.map((id, idx) => {
      if (idx === 0) {
        return {
          id,
          is_working_day: false,
          shiftStart: "10:00:00",
          shiftEnd: "19:00:00"
        };
      }
      return {
        id,
        is_working_day: newScheduleEntries[idx].is_working_day,
        shiftStart: newScheduleEntries[idx].shiftStart,
        shiftEnd: newScheduleEntries[idx].shiftEnd
      };
    });

    const res = await request(baseURL)
      .put(`/api/schedule/${testEmployeeId}`)
      .send(updates);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Графік оновлено");
  });
});