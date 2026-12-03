import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { createApp } from "../src/app.js";
import { seedDatabase } from "../src/scripts/seed.js";

let mongoServer: MongoMemoryServer;
const app = createApp();

let adminToken = "";
let employeeToken = "";
let firstRollId = "";
let firstRollSku = "";
let firstRollLength = 0;

describe("Motobond Inventory API Integration Suite", () => {
  before(async () => {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "test-only-motobond-jwt-secret-key-987654";
    process.env.CORS_ORIGIN = "http://localhost:8443";

    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());

    const seedStats = await seedDatabase({
      adminEmail: "sharan.test@motobondindustries.com",
      adminPassword: "AdminTestPassword#2026",
      employeeEmail: "operator.test@motobondindustries.com",
      employeePassword: "EmployeeTestPassword#2026",
    });

    assert.equal(seedStats.totalProducts, 200);
    assert.equal(seedStats.totalVendors, 4);
    assert.ok(seedStats.rollsInserted > 0);
  });

  after(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("GET /api/health returns 200 and reports connected DB without exposing URI", async () => {
    const res = await request(app).get("/api/health").expect(200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.database.connected, true);
    assert.equal(JSON.stringify(res.body).includes("mongodb"), false);
  });

  it("authenticates Admin (Sharan) & Employee, enforces portal/role RBAC, and revokes on logout", async () => {
    // Reject wrong portal for employee
    await request(app)
      .post("/api/auth/login")
      .send({
        email: "operator.test@motobondindustries.com",
        password: "EmployeeTestPassword#2026",
        portal: "admin",
      })
      .expect(403);

    const adminRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "sharan.test@motobondindustries.com",
        password: "AdminTestPassword#2026",
        portal: "admin",
      })
      .expect(200);
    adminToken = adminRes.body.data.token;
    assert.equal(adminRes.body.data.user.name, "Sharan");
    assert.equal(adminRes.body.data.user.role, "Admin");
    assert.equal("passwordHash" in adminRes.body.data.user, false);

    const empRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "operator.test@motobondindustries.com",
        password: "EmployeeTestPassword#2026",
        portal: "employee",
      })
      .expect(200);
    employeeToken = empRes.body.data.token;
    assert.equal(empRes.body.data.user.role, "Employee");

    // Verify /auth/me
    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    assert.equal(meRes.body.data.name, "Sharan");

    // Verify Employee cannot call Admin routes
    await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({ sku: "MB-UNAUTH-1" })
      .expect(403);
    await request(app)
      .get("/api/purchases")
      .set("Authorization", `Bearer ${employeeToken}`)
      .expect(403);

    // Verify Logout revokes token
    const tempLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: "operator.test@motobondindustries.com",
        password: "EmployeeTestPassword#2026",
      })
      .expect(200);
    const tempToken = tempLogin.body.data.token;
    await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${tempToken}`)
      .expect(200);
    await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${tempToken}`)
      .expect(401);
  });

  it("supports Product CRUD and ensures deleting below 200 does not reset DB on re-seed", async () => {
    const createRes = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Motobond Test Polyimide Tape 12mm",
        sku: "MB-TEST-901",
        category: "Specialty Tapes",
        tapeType: "Kapton Tape",
        width: "12 mm",
        thickness: "0.065 mm",
        brand: "Motobond Pro",
        standardLength: "33 m",
        purchasePrice: 210,
        sellingPrice: 310,
        minimumStockLevel: 5,
      })
      .expect(201);
    assert.equal(createRes.body.data.sku, "MB-TEST-901");

    await request(app)
      .put("/api/products/MB-TEST-901")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Motobond Test Polyimide Updated 12mm" })
      .expect(200);

    await request(app)
      .delete("/api/products/MB-TEST-901")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    // Delete 1 seeded item so total = 199, then verify re-seeding does NOT reset back to 200
    await request(app)
      .delete("/api/products/MB-SP-445")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    const reseedStats = await seedDatabase({
      adminEmail: "sharan.test@motobondindustries.com",
      adminPassword: "AdminTestPassword#2026",
      employeeEmail: "operator.test@motobondindustries.com",
      employeePassword: "EmployeeTestPassword#2026",
    });
    assert.equal(reseedStats.productsInserted, 0);
    assert.equal(reseedStats.totalProducts, 199);
  });

  it("supports Vendor CRUD with strict validation on both create and update", async () => {
    const createVendorRes = await request(app)
      .post("/api/vendors")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        companyName: "Bharat Tape Converters",
        contactPerson: "Suresh Menon",
        phone: "+91 98111 22334",
        email: "sales@bharattapes.in",
        address: "Plot 12, Sector 8 IMT Manesar, Gurugram",
        gstNumber: "06AAACB1234F1Z2",
        paymentTerms: "Net 30",
        status: "Active",
        notes: "Audit test vendor",
        associatedProductSkus: ["MB-DS-101"],
      })
      .expect(201);

    const vendorId = createVendorRes.body.data.vendorId;
    // Update validation rejects invalid GSTIN
    await request(app)
      .put(`/api/vendors/${vendorId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ gstNumber: "INVALID-GST" })
      .expect(400);

    await request(app)
      .put(`/api/vendors/${vendorId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ paymentTerms: "Net 45" })
      .expect(200);

    await request(app)
      .delete(`/api/vendors/${vendorId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
  });

  it("receives stock with PO/invoice/vendor, updates inventory, and reads Purchase History & Alerts", async () => {
    const receiveRes = await request(app)
      .post("/api/stock/receive")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({
        sku: "MB-DS-101",
        rollsAdded: 2,
        vendorId: "VND-1001",
        poNumber: "PO-2026-0088",
        invoiceNumber: "INV-8821",
        purchaseDate: "2026-12-01",
        offerDetails: "5% volume rebate",
        materialNotes: "Batch verified OK",
      })
      .expect(201);

    assert.equal(receiveRes.body.data.rolls.length, 2);
    firstRollId = receiveRes.body.data.rolls[0].rollId;
    firstRollSku = receiveRes.body.data.product.sku;
    firstRollLength = receiveRes.body.data.rolls[0].remainingLength;

    const purchasesRes = await request(app)
      .get("/api/purchases")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(purchasesRes.body.data.some((p: { poNumber: string }) => p.poNumber === "PO-2026-0088"));

    const alertsRes = await request(app)
      .get("/api/alerts/low-stock")
      .set("Authorization", `Bearer ${employeeToken}`)
      .expect(200);
    assert.ok(Array.isArray(alertsRes.body.data));
  });

  it("deducts roll length accurately, blocks over-cutting, and depletes roll & product roll count", async () => {
    // Reject over-cut
    await request(app)
      .post("/api/cuts")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({
        sku: firstRollSku,
        rollId: firstRollId,
        cutMetres: firstRollLength + 10,
      })
      .expect(400);

    // Cut full remaining length of physical roll -> roll becomes Depleted & product.rolls decrements by 1
    const cutRes = await request(app)
      .post("/api/cuts")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({
        sku: firstRollSku,
        rollId: firstRollId,
        cutMetres: firstRollLength,
        operatorName: "Operator Shift A",
      })
      .expect(201);

    assert.equal(cutRes.body.data.roll.status, "Depleted");
    assert.equal(cutRes.body.data.roll.remainingLength, 0);
    assert.equal(cutRes.body.data.movement.rollsDelta, -1);

    const movementsRes = await request(app)
      .get(`/api/movements?sku=${firstRollSku}`)
      .set("Authorization", `Bearer ${employeeToken}`)
      .expect(200);
    assert.ok(movementsRes.body.data.length >= 2);
  });

  it("accepts public Enquiries on POST /api/enquiries and restricts GET to Admin", async () => {
    await request(app)
      .post("/api/enquiries")
      .send({
        fullName: "Aarav Mehta",
        company: "AutoSpec Systems",
        workEmail: "aarav@autospec.in",
        phone: "+91 98200 11223",
        topic: "Custom converting",
        message: "Need 19mm PET badge mounting tape in 50m rolls.",
      })
      .expect(201);

    await request(app)
      .get("/api/enquiries")
      .set("Authorization", `Bearer ${employeeToken}`)
      .expect(403);

    const listRes = await request(app)
      .get("/api/enquiries")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].company, "AutoSpec Systems");
  });

  it("supports direct portal-session access only when ALLOW_DIRECT_PORTAL_ACCESS=true", async () => {
    process.env.ALLOW_DIRECT_PORTAL_ACCESS = "false";
    await request(app)
      .post("/api/auth/portal-session")
      .send({ portal: "admin" })
      .expect(403);

    process.env.ALLOW_DIRECT_PORTAL_ACCESS = "true";
    const adminPortalRes = await request(app)
      .post("/api/auth/portal-session")
      .send({ portal: "admin" })
      .expect(200);
    assert.equal(adminPortalRes.body.data.user.name, "Sharan");
    assert.equal(adminPortalRes.body.data.user.role, "Admin");
    assert.ok(adminPortalRes.body.data.token);

    const empPortalRes = await request(app)
      .post("/api/auth/portal-session")
      .send({ portal: "employee" })
      .expect(200);
    assert.equal(empPortalRes.body.data.user.role, "Employee");
    assert.ok(empPortalRes.body.data.token);

    process.env.ALLOW_DIRECT_PORTAL_ACCESS = "false";
  });

  it("allows CORS preflight and API requests from https://motobond-inventory-platform.vercel.app", async () => {
    const preflight = await request(app)
      .options("/api/products")
      .set("Origin", "https://motobond-inventory-platform.vercel.app")
      .set("Access-Control-Request-Method", "GET")
      .expect(204);
    assert.equal(
      preflight.headers["access-control-allow-origin"],
      "https://motobond-inventory-platform.vercel.app",
    );

    const healthRes = await request(app)
      .get("/api/health")
      .set("Origin", "https://motobond-inventory-platform.vercel.app")
      .expect(200);
    assert.equal(
      healthRes.headers["access-control-allow-origin"],
      "https://motobond-inventory-platform.vercel.app",
    );

    const previewOrigin = "https://motobond-inventory-platform-oonh6vysw-sharansridharan.vercel.app";
    const previewPreflight = await request(app)
      .options("/api/products")
      .set("Origin", previewOrigin)
      .set("Access-Control-Request-Method", "GET")
      .expect(204);
    assert.equal(previewPreflight.headers["access-control-allow-origin"], previewOrigin);

    await request(app)
      .options("/api/products")
      .set("Origin", "https://evil.example.com")
      .set("Access-Control-Request-Method", "GET")
      .expect(403);
  });
});
