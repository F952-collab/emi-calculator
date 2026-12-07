import { useMemo, useState } from "react";
import { calculateEmi, validate } from "./emi.js";

const money = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function Field({ id, label, suffix, value, onChange, onBlur, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`control${error ? " invalid" : ""}`}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-msg`}
        />
        {children || <span className="suffix">{suffix}</span>}
      </div>
      <p id={`${id}-msg`} className={error ? "msg error" : "msg"} role={error ? "alert" : undefined}>
        {error || hint}
      </p>
    </div>
  );
}

export default function EmiCalculator({ initial = {} }) {
  const [form, setForm] = useState({
    amount: "500000",
    rate: "9.5",
    tenure: "5",
    unit: "years",
    ...initial,
  });
  const [touched, setTouched] = useState({});

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const touch = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const { errors, values } = useMemo(() => validate(form), [form]);
  const valid = Object.keys(errors).length === 0;
  const result = useMemo(
    () => (valid ? calculateEmi(values.amount, values.rate, values.months) : null),
    [valid, values]
  );
  const show = (key) => (touched[key] ? errors[key] : undefined);
  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI calculator</h1>

      <div className="grid">
        <div className="inputs">
          <Field
            id="amount"
            label="Loan amount"
            suffix="₹"
            value={form.amount}
            onChange={set("amount")}
            onBlur={touch("amount")}
            error={show("amount")}
            hint="₹1,000 to ₹10,00,00,000"
          />
          <Field
            id="rate"
            label="Interest rate (per year)"
            suffix="%"
            value={form.rate}
            onChange={set("rate")}
            onBlur={touch("rate")}
            error={show("rate")}
            hint="0% to 40%"
          />
          <Field
            id="tenure"
            label="Tenure"
            value={form.tenure}
            onChange={set("tenure")}
            onBlur={touch("tenure")}
            error={show("tenure")}
            hint="Up to 30 years (360 months)"
          >
            <select
              aria-label="Tenure unit"
              value={form.unit}
              onChange={(e) => set("unit")(e.target.value)}
            >
              <option value="years">years</option>
              <option value="months">months</option>
            </select>
          </Field>
        </div>

        <div className="output" aria-live="polite">
          {result ? (
            <>
              <p className="label">Monthly EMI</p>
              <p className="emi-value">{money(result.emi)}</p>

              <div
                className="split"
                role="img"
                aria-label={`${(100 - interestShare).toFixed(0)}% principal, ${interestShare.toFixed(0)}% interest`}
              >
                <span className="principal" style={{ width: `${100 - interestShare}%` }} />
                <span className="interest" style={{ width: `${interestShare}%` }} />
              </div>

              <dl>
                <div>
                  <dt><i className="dot principal" /> Principal</dt>
                  <dd>{money(values.amount)}</dd>
                </div>
                <div>
                  <dt><i className="dot interest" /> Total interest</dt>
                  <dd>{money(result.totalInterest)}</dd>
                </div>
                <div className="total">
                  <dt>Total payment</dt>
                  <dd>{money(result.totalPayment)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="empty">Fix the highlighted fields to see your EMI.</p>
          )}
        </div>
      </div>
    </section>
  );
}
