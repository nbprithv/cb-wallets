import { CdpClient } from "@coinbase/cdp-sdk";
import { Wallet } from "./wallet.entity.js";
import { WalletRepository } from "./wallet.repository.js";

export interface TokenBalance {
  symbol: string;
  amount: string;
}

function formatAmount(amount: bigint, decimals: number): string {
  const str = amount.toString().padStart(decimals + 1, "0");
  const intPart = str.slice(0, str.length - decimals);
  const fracPart = str.slice(str.length - decimals).replace(/0+$/, "");
  return fracPart ? `${intPart}.${fracPart}` : intPart;
}

export class WalletService {
  private cdp: CdpClient;

  constructor(private repo: WalletRepository, cdp?: CdpClient) {
    this.cdp = cdp ?? new CdpClient();
  }

  async getOrCreate(name: string): Promise<{ wallet: Wallet; created: boolean }> {
    const existing = this.repo.findByName(name);
    if (existing) {
      return { wallet: existing, created: false };
    }

    const account = await this.cdp.evm.getOrCreateAccount({ name });
    const wallet = this.repo.save({ name: account.name ?? name, address: account.address });
    return { wallet, created: true };
  }

  async getBalances(address: string): Promise<TokenBalance[]> {
    const { balances } = await this.cdp.evm.listTokenBalances({
      address: address as `0x${string}`,
      network: "base-sepolia",
    });
    return balances.map((b) => ({
      symbol: b.token.symbol ?? b.token.contractAddress,
      amount: formatAmount(b.amount.amount, b.amount.decimals),
    }));
  }

  findByName(name: string): Wallet | undefined {
    return this.repo.findByName(name);
  }

  findAll(): Wallet[] {
    return this.repo.findAll();
  }
}
