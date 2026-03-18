import express from "express";
import dotenv from "dotenv";
import { WalletRepository } from "./wallet/wallet.repository.js";
import { WalletService } from "./wallet/wallet.service.js";
import { createWalletRouter } from "./wallet/wallet.router.js";

dotenv.config();

const repo = new WalletRepository();
const service = new WalletService(repo);

export const app = express();
app.use(express.json());
app.use("/v1/wallets", createWalletRouter(service));

export function startServer(port: number): void {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}
