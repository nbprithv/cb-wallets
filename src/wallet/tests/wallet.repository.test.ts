import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { WalletRepository } from "../wallet.repository.js";
import type { Wallet } from "../wallet.entity.js";

const ALICE: Wallet = {
  name: "AliceWallet",
  address: "0xABCDEF1234567890",
};

const BOB: Wallet = {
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

    it("throws when saving a duplicate name", () => {
      repo.save(ALICE);
      expect(() =>
        repo.save({ ...ALICE, address: "0xOther" })
      ).toThrow();
    });
  });

  describe("findAll", () => {
    it("returns an empty array when no wallets exist", () => {
      expect(repo.findAll()).toEqual([]);
    });

    it("returns all saved wallets", () => {
      repo.save(ALICE);
      repo.save(BOB);
      expect(repo.findAll()).toEqual(expect.arrayContaining([ALICE, BOB]));
      expect(repo.findAll()).toHaveLength(2);
    });

    it("returns a single wallet when only one exists", () => {
      repo.save(ALICE);
      expect(repo.findAll()).toEqual([ALICE]);
    });
  });

  describe("findByName", () => {
    it("returns the wallet for a known name", () => {
      repo.save(ALICE);
      expect(repo.findByName(ALICE.name)).toEqual(ALICE);
    });

    it("returns undefined for an unknown name", () => {
      expect(repo.findByName("UnknownWallet")).toBeUndefined();
    });

    it("returns only the wallet matching the given name", () => {
      repo.save(ALICE);
      repo.save(BOB);
      expect(repo.findByName(BOB.name)).toEqual(BOB);
    });

    it("preserves the original wallet when a duplicate save is attempted", () => {
      repo.save(ALICE);
      try {
        repo.save({ ...ALICE, address: "0xEvil" });
      } catch {
        // expected
      }
      expect(repo.findByName(ALICE.name)).toEqual(ALICE);
    });
  });
});
