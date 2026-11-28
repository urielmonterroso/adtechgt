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
    bank: "Banco Industrial",
    accountType: "Monetaria",
    accountNumber: "000-000000-0",
    holder: "adtechgt / Titular de Cuenta",
    currency: "GTQ",
  },
  {
    id: "bac",
    bank: "BAC Credomatic",
    accountType: "Monetaria",
    accountNumber: "90-000000-0",
    holder: "adtechgt / Titular de Cuenta",
    currency: "GTQ",
  },
  {
    id: "banrural",
    bank: "Banrural",
    accountType: "Ahorro",
    accountNumber: "4000-00000-0",
    holder: "adtechgt / Titular de Cuenta",
    currency: "GTQ",
  },
];