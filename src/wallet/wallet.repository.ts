import { DatabaseSync } from "node:sqlite";
import { Wallet } from "./wallet.entity.js";

export class WalletRepository {
  readonly db: DatabaseSync;

  constructor(dbPath: string = "wallets.db") {
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`PRAGMA foreign_keys = ON`);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS wallets (
        name    TEXT PRIMARY KEY,
        address TEXT NOT NULL
      )
    `);
  }

  findAll(): Wallet[] {
    return this.db
      .prepare("SELECT name, address FROM wallets")
      .all() as unknown as Wallet[];
  }

  findByName(name: string): Wallet | undefined {
    return this.db
      .prepare("SELECT name, address FROM wallets WHERE name = :name")
      .get({ name }) as Wallet | undefined;
  }

  save(wallet: Wallet): Wallet {
    this.db
      .prepare("INSERT INTO wallets (name, address) VALUES (:name, :address)")
      .run({ name: wallet.name, address: wallet.address });
    return wallet;
  }

  close(): void {
    this.db.close();
  }
}
