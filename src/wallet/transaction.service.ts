import { CdpClient, parseEther, parseUnits } from "@coinbase/cdp-sdk";
import { WalletRepository } from "./wallet.repository.js";
import { TransactionRepository } from "./transaction.repository.js";
import { Transaction } from "./transaction.entity.js";

export class TransactionService {
  private cdp: CdpClient;

  constructor(
    private walletRepo: WalletRepository,
    private txRepo: TransactionRepository,
    cdp?: CdpClient
  ) {
    this.cdp = cdp ?? new CdpClient();
  }

  async send(tx: Transaction): Promise<Transaction> {
    const senderWallet = this.walletRepo.findByName(tx.sender);
    if (!senderWallet) {
      throw new Error(`Sender wallet "${tx.sender}" not found`);
    }

    const receiverWallet = this.walletRepo.findByName(tx.receiver);
    if (!receiverWallet) {
      throw new Error(`Receiver wallet "${tx.receiver}" not found`);
    }

    const senderAccount = await this.cdp.evm.getOrCreateAccount({ name: tx.sender });

    const amount = tx.currency === "usdc"
      ? parseUnits(tx.amount.toString(), 6)
      : parseEther(tx.amount.toString());

    console.log("Sender " + tx.sender + " " + senderWallet.address + " " + tx.amount + " " + tx.currency + " " + amount);
    console.log("Receiver " + tx.receiver + " " + receiverWallet.address);


    const { transactionHash } = await senderAccount.transfer({
      to: receiverWallet.address as `0x${string}`,
      amount,
      token: tx.currency as "eth" | "usdc",
      network: "base-sepolia",
    });

    return this.txRepo.save({ ...tx, transactionHash });
  }

  findAll(): Transaction[] {
    return this.txRepo.findAll();
  }
}
