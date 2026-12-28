import "./setup";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app";
import { AppDataSource } from "../data-source";

before(async () => {
    await AppDataSource.initialize();
});

after(async () => {
    await AppDataSource.destroy();
});


test("registering without a body returns 400", async () => {
    const res = await request(app).post("/api/auth/register");
    assert.equal(res.status, 400);
});

test("registering returns a token, and a repeated email returns 409", async () => {
    const data = {
        name: "Test",
        email: `test-${Date.now()}@example.com`,
        password: "secret123",
    };

    const first = await request(app).post("/api/auth/register").send(data);
    assert.equal(first.status, 201);
    assert.ok(first.body.token);
    assert.equal(first.body.user.email, data.email);
    assert.equal(first.body.user.password, undefined);

    const second = await request(app).post("/api/auth/register").send(data);
    assert.equal(second.status, 409);
});

test("login works only with the correct password", async () => {
    const data = {
        name: "Test",
        email: `login-${Date.now()}@example.com`,
        password: "secret123",
    };

    await request(app).post("/api/auth/register").send(data);

    const ok = await request(app)
        .post("/api/auth/login")
        .send({ email: data.email, password: data.password });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token);
    assert.equal(ok.body.user.password, undefined);

    const wrong = await request(app)
        .post("/api/auth/login")
        .send({ email: data.email, password: "wrong1234" });
    assert.equal(wrong.status, 401);

    const unknown = await request(app)
        .post("/api/auth/login")
        .send({ email: "nobody@example.com", password: data.password });
    assert.equal(unknown.status, 401);
});


test("a token stops working after logout", async () => {
    const res = await request(app).post("/api/auth/register").send({
        name: "Test",
        email: `logout-${Date.now()}@example.com`,
        password: "secret123",
    });
    const header = `Bearer ${res.body.token}`;

    const first = await request(app).post("/api/auth/logout").set("Authorization", header);
    assert.equal(first.status, 204);

    const second = await request(app).post("/api/auth/logout").set("Authorization", header);
    assert.equal(second.status, 401);
});



test("a user can view and update their own profile", async () => {
    const res = await request(app).post("/api/auth/register").send({
        name: "Test",
        email: `me-${Date.now()}@example.com`,
        password: "secret123",
    });
    const header = `Bearer ${res.body.token}`;

    const anonymous = await request(app).get("/api/auth/me");
    assert.equal(anonymous.status, 401);

    const update = await request(app)
        .patch("/api/auth/me")
        .set("Authorization", header)
        .send({ name: "New Name" });
    assert.equal(update.status, 200);

    const me = await request(app).get("/api/auth/me").set("Authorization", header);
    assert.equal(me.status, 200);
    assert.equal(me.body.name, "New Name");
    assert.equal(me.body.password, undefined);
});


test("an oversized upload returns 413", async () => {
    const res = await request(app).post("/api/auth/register").send({
        name: "Test",
        email: `upload-${Date.now()}@example.com`,
        password: "secret123",
    });

    const upload = await request(app)
        .post("/api/auth/me/picture")
        .set("Authorization", `Bearer ${res.body.token}`)
        .attach("picture", Buffer.alloc(20 * 1024 * 1024), "big.jpg");

    assert.equal(upload.status, 413);
});