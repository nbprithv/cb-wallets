import { Router, Request, Response } from "express";
import { WalletService } from "./wallet.service.js";

export function createWalletRouter(service: WalletService): Router {
  const router = Router();

  router.post("/", async (req: Request, res: Response) => {
    const { name } = req.body as { name?: string };
    if (!name) {
      res.status(400).json({ error: "name is required" });
      return;
    }

    try {
      const { wallet, created } = await service.getOrCreate(name);
      res.status(created ? 201 : 200).json(wallet);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message.includes("must be a valid name")) {
        res.status(400).json({
          error: "Name must be 2–36 characters and contain only letters, numbers, and hyphens (e.g. my-wallet).",
        });
        return;
      }
      console.error("POST /v1/wallets error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/", (_req: Request, res: Response) => {
    res.json(service.findAll());
  });

  router.get("/:name/balances", async (req: Request, res: Response) => {
    const wallet = service.findByName(req.params["name"] as string);
    if (!wallet) {
      res.status(404).json({ error: "Wallet not found" });
      return;
    }
    try {
      const balances = await service.getBalances(wallet.address);
      res.json(balances);
    } catch (err) {
      console.error("GET /v1/wallets/:name/balances error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/:name", (req: Request, res: Response) => {
    const wallet = service.findByName(req.params["name"] as string);
    if (!wallet) {
      res.status(404).json({ error: "Wallet not found" });
      return;
    }
    res.json(wallet);
  });

  return router;
}
