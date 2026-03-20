import { DatabaseSync } from "node:sqlite";
import { Transaction } from "./transaction.entity.js";

export class TransactionRepository {
  constructor(private db: DatabaseSync) {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS transactions (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        sender          TEXT NOT NULL REFERENCES wallets,
        receiver        TEXT NOT NULL REFERENCES wallets,
        amount          REAL NOT NULL,
        currency        TEXT NOT NULL,
        transactionHash TEXT
      )
    `);
  }

  save(tx: Transaction): Transaction {
    this.db
      .prepare(
        "INSERT INTO transactions (sender, receiver, amount, currency, transactionHash) VALUES (:sender, :receiver, :amount, :currency, :transactionHash)"
      )
      .run({ sender: tx.sender, receiver: tx.receiver, amount: tx.amount, currency: tx.currency, transactionHash: tx.transactionHash ?? null });
    return tx;
  }

  findAll(): Transaction[] {
    return this.db
      .prepare("SELECT sender, receiver, amount, currency, transactionHash FROM transactions")
      .all() as unknown as Transaction[];
  }
}
