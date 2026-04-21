/**
 * Tests mock the database so they run without a real PostgreSQL instance.
 * The DB layer is tested separately via integration tests (requires Docker).
 */

jest.mock("../src/config/database", () => ({
  sequelize: { authenticate: jest.fn(), sync: jest.fn() },
  connectDB: jest.fn(),
}));

jest.mock("../src/models", () => {
  const users = [];
  const workOrders = [];

  const UserMock = {
    findOne: jest.fn(({ where }) =>
      Promise.resolve(users.find((u) => u.email === where.email && u.isActive !== false) || null)
    ),
    findByPk: jest.fn((id) => Promise.resolve(users.find((u) => u.id === id) || null)),
    create: jest.fn(({ name, email, password, role }) => {
      const user = {
        id: `user-${Date.now()}`,
        name,
        email,
        password,
        role: role || "technician",
        isActive: true,
        toSafeJSON: function () {
          const { password: _p, ...safe } = this;
          return safe;
        },
        validatePassword: async (plain) => plain === password,
      };
      users.push(user);
      return Promise.resolve(user);
    }),
  };

  const WorkOrderMock = {
    findAll: jest.fn(() => Promise.resolve(workOrders)),
    findByPk: jest.fn((id) => Promise.resolve(workOrders.find((w) => w.id === id) || null)),
    count: jest.fn(() => Promise.resolve(workOrders.length)),
    create: jest.fn((data) => {
      const wo = {
        id: `wo-${Date.now()}`,
        woNumber: `WO-2024-${String(workOrders.length + 1).padStart(5, "0")}`,
        ...data,
        status: "open",
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      workOrders.push(wo);
      return Promise.resolve(wo);
    }),
  };

  const CommentMock = {
    create: jest.fn((data) => Promise.resolve({ id: `c-${Date.now()}`, ...data })),
  };

  return { User: UserMock, WorkOrder: WorkOrderMock, Comment: CommentMock };
});

const request = require("supertest");
const app = require("../src/app");

describe("Health check", () => {
  it("GET /health returns 200", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("Auth routes", () => {
  const user = { name: "Test Tech", email: "test@petrotrack.com", password: "pass123", role: "technician" };

  it("POST /api/auth/register creates a user and returns token", async () => {
    const res = await request(app).post("/api/auth/register").send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.password).toBeUndefined();
  });

  it("POST /api/auth/register fails with missing fields", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "x@x.com" });
    expect(res.statusCode).toBe(400);
  });

  it("POST /api/auth/login returns token for valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("POST /api/auth/login rejects wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(401);
  });
});

describe("Work order routes", () => {
  it("GET /api/work-orders returns 401 without token", async () => {
    const res = await request(app).get("/api/work-orders");
    expect(res.statusCode).toBe(401);
  });

  it("GET /api/work-orders returns list when authenticated", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({
      email: "test@petrotrack.com",
      password: "pass123",
    });
    const token = loginRes.body.token;

    const res = await request(app)
      .get("/api/work-orders")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.workOrders)).toBe(true);
  });
});
