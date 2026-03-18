import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import express from "express";
import type { CdpClient } from "@coinbase/cdp-sdk";
import { WalletRepository } from "../wallet/wallet.repository.js";
import { WalletService } from "../wallet/wallet.service.js";
import { createWalletRouter } from "../wallet/wallet.router.js";

const MOCK_ADDRESS = "0xDeaDbeefdEAdbeefdEadbEEFdeadbeEFdEaDbeeF";

function buildApp(mockCdp: CdpClient) {
  const repo = new WalletRepository(":memory:");
  const service = new WalletService(repo, mockCdp);
  const app = express();
  app.use(express.json());
  app.use("/v1/wallets", createWalletRouter(service));
  return app;
}

function makeMockCdp(name = "TestWallet"): { cdp: CdpClient; spy: ReturnType<typeof vi.fn> } {
  const spy = vi.fn().mockResolvedValue({ name, address: MOCK_ADDRESS });
  const cdp = { evm: { getOrCreateAccount: spy } } as unknown as CdpClient;
  return { cdp, spy };
}

describe("POST /v1/wallets", () => {
  let app: ReturnType<typeof buildApp>;
  let spy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    const mock = makeMockCdp();
    spy = mock.spy;
    app = buildApp(mock.cdp);
  });

  it("returns 201 and the wallet on creation", async () => {
    const res = await request(app)
      .post("/v1/wallets")
      .send({ email: "alice@example.com", name: "TestWallet" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      email: "alice@example.com",
      name: "TestWallet",
      address: MOCK_ADDRESS,
    });
    expect(spy).toHaveBeenCalledOnce();
    expect(spy).toHaveBeenCalledWith({ name: "TestWallet" });
  });

  it("returns 200 and the same wallet on a duplicate request", async () => {
    await request(app)
      .post("/v1/wallets")
      .send({ email: "alice@example.com", name: "TestWallet" });

    const res = await request(app)
      .post("/v1/wallets")
      .send({ email: "alice@example.com", name: "TestWallet" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      email: "alice@example.com",
      name: "TestWallet",
      address: MOCK_ADDRESS,
    });
    expect(spy).toHaveBeenCalledOnce(); // CDP called only once; second hit DB
  });

  it("returns 400 when email is missing", async () => {
    const res = await request(app)
      .post("/v1/wallets")
      .send({ name: "TestWallet" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "email and name are required" });
    expect(spy).not.toHaveBeenCalled();
  });

  it("returns 400 when name is missing", async () => {
    const res = await request(app)
      .post("/v1/wallets")
      .send({ email: "alice@example.com" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "email and name are required" });
    expect(spy).not.toHaveBeenCalled();
  });

  it("returns 400 when body is empty", async () => {
    const res = await request(app).post("/v1/wallets").send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "email and name are required" });
  });
});

describe("GET /v1/wallets/:email", () => {
  let app: ReturnType<typeof buildApp>;

  beforeEach(() => {
    app = buildApp(makeMockCdp().cdp);
  });

  it("returns 200 and the wallet for an existing email", async () => {
    await request(app)
      .post("/v1/wallets")
      .send({ email: "alice@example.com", name: "TestWallet" });

    const res = await request(app).get("/v1/wallets/alice@example.com");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      email: "alice@example.com",
      name: "TestWallet",
      address: MOCK_ADDRESS,
    });
  });

  it("returns 404 for an unknown email", async () => {
    const res = await request(app).get("/v1/wallets/unknown@example.com");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Wallet not found" });
  });
});
