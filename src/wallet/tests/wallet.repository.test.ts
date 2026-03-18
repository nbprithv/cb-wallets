import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { WalletRepository } from "../wallet.repository.js";
import type { Wallet } from "../wallet.entity.js";

const ALICE: Wallet = {
  email: "alice@example.com",
  name: "AliceWallet",
  address: "0xABCDEF1234567890",
};

const BOB: Wallet = {
  email: "bob@example.com",
  name: "BobWallet",
  address: "0x0987654321FEDCBA",
};

describe("WalletRepository", () => {
  let repo: WalletRepository;

  beforeEach(() => {
    repo = new WalletRepository(":memory:");
  });

  afterEach(() => {
    repo.close();
  });

  describe("save", () => {
    it("persists a wallet and returns it", () => {
      const result = repo.save(ALICE);
      expect(result).toEqual(ALICE);
    });

    it("throws when saving a duplicate email", () => {
      repo.save(ALICE);
      expect(() =>
        repo.save({ ...ALICE, name: "OtherName", address: "0xOther" })
      ).toThrow();
    });
  });

  describe("findByEmail", () => {
    it("returns the wallet for a known email", () => {
      repo.save(ALICE);
      expect(repo.findByEmail(ALICE.email)).toEqual(ALICE);
    });

    it("returns undefined for an unknown email", () => {
      expect(repo.findByEmail("nobody@example.com")).toBeUndefined();
    });

    it("returns only the wallet matching the given email", () => {
      repo.save(ALICE);
      repo.save(BOB);
      expect(repo.findByEmail(BOB.email)).toEqual(BOB);
    });

    it("preserves the original wallet when a duplicate save is attempted", () => {
      repo.save(ALICE);
      try {
        repo.save({ ...ALICE, name: "Impostor", address: "0xEvil" });
      } catch {
        // expected
      }
      expect(repo.findByEmail(ALICE.email)).toEqual(ALICE);
    });
  });
});
