import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { WalletRepository } from "../wallet.repository.js";
import { TransactionRepository } from "../transaction.repository.js";
import type { Transaction } from "../transaction.entity.js";

const ALICE_WALLET = {
  name: "AliceWallet",
  address: "0xABCDEF1234567890",
};

const BOB_WALLET = {
  name: "BobWallet",
  address: "0x0987654321FEDCBA",
};

const TX_ALICE_TO_BOB: Transaction = {
  sender: "AliceWallet",
  receiver: "BobWallet",
  amount: 1.5,
  currency: "ETH",
  transactionHash: null,
};

const TX_BOB_TO_ALICE: Transaction = {
  sender: "BobWallet",
  receiver: "AliceWallet",
  amount: 0.5,
  currency: "USDC",
  transactionHash: null,
};

describe("TransactionRepository", () => {
  let walletRepo: WalletRepository;
  let txRepo: TransactionRepository;

  beforeEach(() => {
    walletRepo = new WalletRepository(":memory:");
    walletRepo.save(ALICE_WALLET);
    walletRepo.save(BOB_WALLET);
    txRepo = new TransactionRepository(walletRepo.db);
  });

  afterEach(() => {
    walletRepo.close();
  });

  describe("save", () => {
    it("persists a transaction and returns it", () => {
      const result = txRepo.save(TX_ALICE_TO_BOB);
      expect(result).toEqual(TX_ALICE_TO_BOB);
    });

    it("throws when sender does not reference a known wallet name", () => {
      expect(() =>
        txRepo.save({ ...TX_ALICE_TO_BOB, sender: "UnknownWallet" })
      ).toThrow();
    });

    it("throws when receiver does not reference a known wallet name", () => {
      expect(() =>
        txRepo.save({ ...TX_ALICE_TO_BOB, receiver: "UnknownWallet" })
      ).toThrow();
    });
  });

  describe("findAll", () => {
    it("returns an empty array when no transactions exist", () => {
      expect(txRepo.findAll()).toEqual([]);
    });

    it("returns all saved transactions", () => {
      txRepo.save(TX_ALICE_TO_BOB);
      txRepo.save(TX_BOB_TO_ALICE);
      expect(txRepo.findAll()).toEqual(
        expect.arrayContaining([TX_ALICE_TO_BOB, TX_BOB_TO_ALICE])
      );
      expect(txRepo.findAll()).toHaveLength(2);
    });
  });
});
