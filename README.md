# Loan EMI Calculator

A small React component that calculates the monthly EMI and total interest for a loan.

## Features

- Inputs: loan amount, yearly interest rate, tenure (years or months)
- Validation with inline errors (shown after a field is touched):
  - amount ₹1,000 – ₹10,00,00,000
  - rate 0% – 40% (0% is handled without dividing by zero)
  - tenure a whole number, 1 month – 30 years
- Outputs: monthly EMI, total interest, total payment, and a principal-vs-interest bar
- Accessible: labelled inputs, `aria-invalid`, error `role="alert"`, live-updating results
- Responsive layout

## Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
r = annual rate / 12 / 100,   n = tenure in months
Total interest = EMI × n − P
```

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the maths and validation (Node's built-in runner)
npm run build
```

## Structure

| File | Purpose |
| --- | --- |
| `src/emi.js` | Pure functions: `calculateEmi`, `validate` (no React, unit tested) |
| `src/EmiCalculator.jsx` | The component; accepts optional `initial` prop to prefill values |
| `src/emi.test.js` | Tests, including a known case (₹10,00,000 @ 10% for 5 years → ₹21,247/month) |

## Usage

```jsx
import EmiCalculator from "./EmiCalculator.jsx";
<EmiCalculator initial={{ amount: "250000", rate: "8", tenure: "3" }} />
```

## Assumptions

- Monthly compounding on a reducing balance (the standard bank EMI method).
- Amounts displayed in INR, rounded to whole rupees; calculations use full precision.
