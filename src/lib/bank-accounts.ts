export interface BankAccount {
  id: string;
  bank: string;
  accountType: string;
  accountNumber: string;
  holder: string;
  currency: string;
}

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "bi",
    bank: "Banrural",
    accountType: "Monetaria",
    accountNumber: "3295077536",
    holder: "ADTECHGT - Titular de Cuenta",
    currency: "GTQ",
  },
];