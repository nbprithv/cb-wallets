import { DatabaseSync } from "node:sqlite";
import { Wallet } from "./wallet.entity.js";

export class WalletRepository {
  private db: DatabaseSync;

  constructor(dbPath: string = "wallets.db") {
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS wallets (
        email   TEXT PRIMARY KEY,
        name    TEXT NOT NULL,
        address TEXT NOT NULL
      )
    `);
  }

  findByEmail(email: string): Wallet | undefined {
    const stmt = this.db.prepare(
      "SELECT email, name, address FROM wallets WHERE email = :email"
    );
    return stmt.get({ email }) as Wallet | undefined;
  }

  save(wallet: Wallet): Wallet {
    this.db
      .prepare(
        "INSERT INTO wallets (email, name, address) VALUES (:email, :name, :address)"
      )
      .run({ email: wallet.email, name: wallet.name, address: wallet.address });
    return wallet;
  }

  close(): void {
    this.db.close();
  }
}
