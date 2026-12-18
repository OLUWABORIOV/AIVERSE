export interface NigerianBankGroup {
  label: string;
  banks: string[];
}

export const NIGERIAN_BANK_GROUPS: NigerianBankGroup[] = [
  {
    label: "Commercial & Non-Interest Banks",
    banks: [
      "Access Bank",
      "Citibank Nigeria",
      "Ecobank Nigeria",
      "Fidelity Bank",
      "First Bank of Nigeria (FirstBank)",
      "First City Monument Bank (FCMB)",
      "Globus Bank",
      "Guaranty Trust Bank (GTBank)",
      "Heritage Bank",
      "Jaiz Bank",
      "Keystone Bank",
      "Lotus Bank",
      "Optimus Bank",
      "Parallex Bank",
      "Polaris Bank",
      "PremiumTrust Bank",
      "Providus Bank",
      "Signature Bank",
      "Stanbic IBTC Bank",
      "Standard Chartered Bank Nigeria",
      "Sterling Bank",
      "SunTrust Bank",
      "TAJBank",
      "Titan Trust Bank",
      "Union Bank of Nigeria",
      "United Bank for Africa (UBA)",
      "Unity Bank",
      "Wema Bank (ALAT)",
      "Zenith Bank",
    ],
  },
  {
    label: "Digital & Microfinance Banks",
    banks: [
      "OPay (Paycom)",
      "PalmPay",
      "Kuda Bank",
      "Moniepoint Microfinance Bank",
      "Carbon",
      "FairMoney Microfinance Bank",
      "VFD Microfinance Bank (VBank)",
      "Mintyn (Mint Finex MFB)",
      "Rubies Bank",
      "Sparkle Microfinance Bank",
      "Raven Bank",
      "Eyowo",
      "GoMoney",
      "Paga",
      "Chipper Cash",
    ],
  },
];

export const ALL_NIGERIAN_BANKS: string[] = NIGERIAN_BANK_GROUPS.flatMap((group) => group.banks);

export const OTHER_BANK_OPTION = "Other Nigerian Bank";
