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

test("POST /api/users without a body returns 400", async () => {
    const res = await request(app).post("/api/users");
    assert.equal(res.status, 400);
});


test("an oversized upload returns 413", async () => {
    const bigFile = Buffer.alloc(20 * 1024 * 1024);

    const res = await request(app)
        .post("/api/users/1/picture")
        .attach("picture", bigFile, "big.jpg");

    assert.equal(res.status, 413);
});


test("importing twice keeps users in both audits", async () => {
    const first = await request(app).post("/api/import");
    assert.equal(first.status, 200);
    const firstId = (await request(app).get("/api/audits")).body[0].id;

    const second = await request(app).post("/api/import");
    assert.equal(second.status, 200);
    const secondId = (await request(app).get("/api/audits")).body[0].id;

    assert.notEqual(firstId, secondId);

    const a = (await request(app).get(`/api/audits/${firstId}`)).body;
    const b = (await request(app).get(`/api/audits/${secondId}`)).body;

    assert.ok(a.users.length > 0);
    assert.equal(a.users.length, a.imported);
    assert.equal(b.users.length, b.imported);
    assert.equal(b.users.length, a.users.length);
});