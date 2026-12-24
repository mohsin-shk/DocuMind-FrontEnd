import { useState, type FC } from "react";

const FILE_NAME = "supplier_agreement.pdf";

interface Clause {
  num: number;
  title: string;
  /** The sentence that gets marked when it holds the answer. */
  key: string;
  rest?: string;
}

const CLAUSES: Clause[] = [
  { num: 4,  title: "Payment",     key: "Invoices are due within 45 days of receipt.", rest: "Late payments accrue interest at 1.5% per month." },
  { num: 9,  title: "Renewal",     key: "This agreement renews each year on 1 March unless either party opts out in writing at least 90 days before that date." },
  { num: 11, title: "Termination", key: "Either party may end this agreement by giving 60 days of written notice.", rest: "Fees for work already delivered remain payable." },
];

const QUESTIONS = [
  { question: "When does it renew?",    clause: 9,  answer: "Every year on 1 March, unless either side opts out in writing at least 90 days before." },
  { question: "How do we end it?",      clause: 11, answer: "Give 60 days of written notice. You still pay for work already delivered." },
  { question: "When are invoices due?", clause: 4,  answer: "Within 45 days of receipt. After that, interest runs at 1.5% per month." },
];

// Styles live with the rest of the landing page CSS in LandingPage.tsx.
const HeroDemo: FC = () => {
  const [active, setActive] = useState(QUESTIONS[0]);

  return (
    <section className="dm-demo" aria-label="Example: asking a supplier agreement a question">
      <div className="dm-demo-questions">
        {QUESTIONS.map(q => (
          <button key={q.clause} type="button" aria-pressed={q === active} onClick={() => setActive(q)}>
            {q.question}
          </button>
        ))}
      </div>
      <div className="dm-sheet">
        <h2>Supplier agreement</h2>
        <p className="dm-sheet-file">{FILE_NAME}</p>
        {CLAUSES.map(c => (
          <div className="dm-clause" key={c.num}>
            <span className="dm-clause-num">{c.num}</span>
            <span>
              <b>{c.title}.</b>{" "}
              <mark className={c.num === active.clause ? "on" : undefined}>{c.key}</mark>
              {c.rest && ` ${c.rest}`}
            </span>
          </div>
        ))}
      </div>
      <div className="dm-answer" aria-live="polite">
        <p>{active.answer}</p>
        <small>Source: {FILE_NAME}</small>
      </div>
    </section>
  );
};

export default HeroDemo;
