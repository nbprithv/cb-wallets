import { Router, Request, Response } from "express";
import { TransactionService } from "./transaction.service.js";

export function createTransactionRouter(service: TransactionService): Router {
  const router = Router();

  router.post("/", async (req: Request, res: Response) => {
    const { sender, receiver, amount, currency } = req.body as {
      sender?: string;
      receiver?: string;
      amount?: number;
      currency?: string;
    };

    if (!sender || !receiver || amount == null || !currency) {
      res.status(400).json({ error: "sender, receiver, amount, and currency are required" });
      return;
    }

    try {
      const transaction = await service.send({ sender, receiver, amount: Number(amount), currency });
      res.status(201).json(transaction);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message.includes("not found")) {
        res.status(404).json({ error: message });
        return;
      }
      console.error("POST /v1/transactions error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  router.get("/", (_req: Request, res: Response) => {
    res.json(service.findAll());
  });

  return router;
}
