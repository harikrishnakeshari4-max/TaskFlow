import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";

let mongo;
let app;
let token;

beforeAll(async () => {
  process.env.JWT_SECRET = "test_secret_only_for_automated_tests";
  process.env.NODE_ENV = "test";

  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  const module = await import("../src/app.js");
  app = module.default;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();

  const response = await request(app).post("/api/auth/register").send({
    name: "Test User",
    email: "test@example.com",
    password: "password123"
  });

  token = response.body.token;
});

test("health endpoint responds", async () => {
  const response = await request(app).get("/api/health");

  expect(response.status).toBe(200);
  expect(response.body.status).toBe("ok");
});

test("register, create, list and delete a task", async () => {
  expect(token).toBeTruthy();

  const created = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Assessment demo", priority: "high", category: "work" });

  expect(created.status).toBe(201);
  expect(created.body.task.title).toBe("Assessment demo");
  expect(created.body.task.category).toBe("work");

  const listed = await request(app)
    .get("/api/tasks")
    .set("Authorization", `Bearer ${token}`);

  expect(listed.status).toBe(200);
  expect(listed.body.tasks).toHaveLength(1);
  expect(listed.body.pagination.total).toBe(1);

  const deleted = await request(app)
    .delete(`/api/tasks/${created.body.task._id}`)
    .set("Authorization", `Bearer ${token}`);

  expect(deleted.status).toBe(200);
});

test("rejects unauthenticated task access", async () => {
  const response = await request(app).get("/api/tasks");
  expect(response.status).toBe(401);
});

test("does not expose another user's task", async () => {
  const task = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Private task" });

  const secondUser = await request(app).post("/api/auth/register").send({
    name: "Other User",
    email: "other@example.com",
    password: "password123"
  });

  const response = await request(app)
    .get(`/api/tasks/${task.body.task._id}`)
    .set("Authorization", `Bearer ${secondUser.body.token}`);

  expect(response.status).toBe(404);
});

test("supports filtering, sorting, overdue flag, and completion timestamp", async () => {
  const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const futureDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

  const overdueRes = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Overdue report",
      priority: "high",
      category: "work",
      dueDate: pastDate
    });

  await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Groceries",
      priority: "low",
      category: "personal",
      dueDate: futureDate
    });

  const overdueList = await request(app)
    .get("/api/tasks?overdue=true&category=work")
    .set("Authorization", `Bearer ${token}`);

  expect(overdueList.status).toBe(200);
  expect(overdueList.body.tasks).toHaveLength(1);
  expect(overdueList.body.tasks[0].title).toBe("Overdue report");

  const prioritySorted = await request(app)
    .get("/api/tasks?sort=priority")
    .set("Authorization", `Bearer ${token}`);

  expect(prioritySorted.status).toBe(200);
  expect(prioritySorted.body.tasks[0].priority).toBe("high");

  const completed = await request(app)
    .patch(`/api/tasks/${overdueRes.body.task._id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ status: "completed" });

  expect(completed.status).toBe(200);
  expect(completed.body.task.completedAt).toBeTruthy();

  const stats = await request(app)
    .get("/api/tasks/stats/summary")
    .set("Authorization", `Bearer ${token}`);

  expect(stats.status).toBe(200);
  expect(stats.body.stats.total).toBe(2);
  expect(stats.body.stats.completed).toBe(1);
  expect(stats.body.stats.dueSoon).toBe(1);
  expect(stats.body.stats.byPriority.high).toBe(1);
});

test("supports profile update and password change", async () => {
  const profileRes = await request(app)
    .patch("/api/auth/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Updated User" });

  expect(profileRes.status).toBe(200);
  expect(profileRes.body.user.name).toBe("Updated User");

  const wrongPass = await request(app)
    .patch("/api/auth/password")
    .set("Authorization", `Bearer ${token}`)
    .send({ currentPassword: "wrongpassword", newPassword: "newpassword123" });

  expect(wrongPass.status).toBe(400);

  const okPass = await request(app)
    .patch("/api/auth/password")
    .set("Authorization", `Bearer ${token}`)
    .send({ currentPassword: "password123", newPassword: "newpassword123" });

  expect(okPass.status).toBe(200);

  const loginNew = await request(app).post("/api/auth/login").send({
    email: "test@example.com",
    password: "newpassword123"
  });

  expect(loginNew.status).toBe(200);
  expect(loginNew.body.token).toBeTruthy();
});
