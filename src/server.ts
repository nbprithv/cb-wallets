import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { WalletRepository } from "./wallet/wallet.repository.js";
import { WalletService } from "./wallet/wallet.service.js";
import { createWalletRouter } from "./wallet/wallet.router.js";
import { TransactionRepository } from "./wallet/transaction.repository.js";
import { TransactionService } from "./wallet/transaction.service.js";
import { createTransactionRouter } from "./wallet/transaction.router.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const walletRepo = new WalletRepository();
const txRepo = new TransactionRepository(walletRepo.db);
const walletService = new WalletService(walletRepo);
const txService = new TransactionService(walletRepo, txRepo);

export const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "../../public")));
app.use("/v1/wallets", createWalletRouter(walletService));
app.use("/v1/transactions", createTransactionRouter(txService));

export function startServer(port: number): void {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}
