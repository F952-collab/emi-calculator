import test from "node:test";
import assert from "node:assert/strict";
import { calculateEmi, validate } from "./emi.js";

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} !~ ${b}`);

test("known EMI: 10,00,000 at 10% for 5 years", () => {
  const { emi, totalInterest } = calculateEmi(1000000, 10, 60);
  close(emi, 21247.04);
  close(totalInterest, 274822.4, 1);
});

test("0% rate splits principal evenly", () => {
  const { emi, totalInterest } = calculateEmi(120000, 0, 12);
  close(emi, 10000);
  close(totalInterest, 0);
});

test("total payment = emi * months", () => {
  const { emi, totalPayment } = calculateEmi(500000, 8.5, 36);
  close(totalPayment, emi * 36, 1e-6);
});

const ok = { amount: "500000", rate: "9", tenure: "5", unit: "years" };

test("valid input has no errors", () => {
  assert.deepEqual(validate(ok).errors, {});
  assert.equal(validate(ok).values.months, 60);
});

test("rejects empty, negative and out-of-range values", () => {
  assert.ok(validate({ ...ok, amount: "" }).errors.amount);
  assert.ok(validate({ ...ok, amount: "-5" }).errors.amount);
  assert.ok(validate({ ...ok, rate: "55" }).errors.rate);
  assert.ok(validate({ ...ok, rate: "abc" }).errors.rate);
  assert.ok(validate({ ...ok, tenure: "0" }).errors.tenure);
  assert.ok(validate({ ...ok, tenure: "31" }).errors.tenure);
  assert.ok(validate({ ...ok, tenure: "2.5" }).errors.tenure);
});

test("tenure limit applies in months too", () => {
  assert.ok(validate({ ...ok, unit: "months", tenure: "361" }).errors.tenure);
  assert.deepEqual(validate({ ...ok, unit: "months", tenure: "360" }).errors, {});
});
