import { money } from './domain';
export type BusinessFunds = { wallet: number; credit: number; creditId: string | null };
export const emptyBusinessFunds: BusinessFunds = { wallet: 0, credit: 0, creditId: null };

export function requireBusinessFunds(funds: BusinessFunds, amount: number) {
  const available = Math.max(funds.wallet, funds.credit);
  if (available < amount) {
    throw new Error(`You’re ${money(amount - available)} short. Add ${money(amount - funds.wallet)} to the test wallet or use approved credit. This action requires ${money(amount)} from one source.`);
  }
}
