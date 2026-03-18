import { CdpClient } from "@coinbase/cdp-sdk";
import { Wallet } from "./wallet.entity.js";
import { WalletRepository } from "./wallet.repository.js";

export class WalletService {
  private cdp: CdpClient;

  constructor(private repo: WalletRepository, cdp?: CdpClient) {
    this.cdp = cdp ?? new CdpClient();
  }

  async getOrCreate(email: string, name: string): Promise<{ wallet: Wallet; created: boolean }> {
    const existing = this.repo.findByEmail(email);
    if (existing) {
      return { wallet: existing, created: false };
    }

    const account = await this.cdp.evm.getOrCreateAccount({ name });
    const wallet = this.repo.save({ email, name: account.name ?? name, address: account.address });
    return { wallet, created: true };
  }

  findByEmail(email: string): Wallet | undefined {
    return this.repo.findByEmail(email);
  }
}
