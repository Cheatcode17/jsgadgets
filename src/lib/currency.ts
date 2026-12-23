export const FREE_SHIPPING_THRESHOLD = 150000;
export const SHIPPING_FEE = 5000;

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
