import { Router, Request, Response } from "express";
import { WalletService } from "./wallet.service.js";

export function createWalletRouter(service: WalletService): Router {
  const router = Router();

  router.post("/", async (req: Request, res: Response) => {
    const { email, name } = req.body as { email?: string; name?: string };
    if (!email || !name) {
      res.status(400).json({ error: "email and name are required" });
      return;
    }

    try {
      const { wallet, created } = await service.getOrCreate(email, name);
      res.status(created ? 201 : 200).json(wallet);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/:email", (req: Request, res: Response) => {
    const wallet = service.findByEmail(req.params["email"] as string);
    if (!wallet) {
      res.status(404).json({ error: "Wallet not found" });
      return;
    }
    res.json(wallet);
  });

  return router;
}
