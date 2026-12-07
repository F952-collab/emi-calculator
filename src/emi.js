export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 40 },
  months: { min: 1, max: 360 },
};

/**
 * Standard reducing-balance EMI:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where r = annualRate / 12 / 100 and n = tenure in months.
 * A 0% rate falls back to P / n.
 */
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

export function toMonths(tenure, unit) {
  return unit === "years" ? tenure * 12 : tenure;
}

/**
 * Takes raw input strings; returns { errors, values }.
 * `values` is only meaningful when `errors` is empty.
 */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};
  const num = (v) => (String(v).trim() === "" ? NaN : Number(v));

  const a = num(amount);
  if (Number.isNaN(a)) errors.amount = "Enter the loan amount.";
  else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
    errors.amount = `Amount must be between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}.`;

  const r = num(rate);
  if (Number.isNaN(r)) errors.rate = "Enter the yearly interest rate.";
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;

  const t = num(tenure);
  const months = toMonths(t, unit);
  if (Number.isNaN(t)) errors.tenure = "Enter the loan tenure.";
  else if (!Number.isInteger(t)) errors.tenure = "Tenure must be a whole number.";
  else if (months < LIMITS.months.min || months > LIMITS.months.max)
    errors.tenure = "Tenure must be between 1 month and 30 years.";

  return { errors, values: { amount: a, rate: r, months } };
}
