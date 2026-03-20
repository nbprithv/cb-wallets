export interface Transaction {
  sender: string;
  receiver: string;
  amount: number;
  currency: string;
  transactionHash?: string | null;
}
