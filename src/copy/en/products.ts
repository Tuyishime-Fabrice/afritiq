export const products = {
  title: "Products and innovation", description: "Products designed and developed by AFRITIQ, each clearly marked as in development, in pilot or launched.",
  h: "Products we are building.", lead: "Technology of our own, made for problems we keep seeing. We label how far along each one is, because a promising prototype and a proven product are different things.",
  labels: { h: "What the labels mean", p: "A product that is launched has all 24 rays. One in development has eight." }, for: "For", read: "Read about it",
  idea: { h: "Have a problem that deserves a product?", p: "If several organizations in your sector share the same difficulty, it may be better solved once, as a product. We would like to hear about it.", go: "Suggest a product idea" },
  last: { h: "Want to shape one of them?", p: "We are looking for partners who will test early versions and tell us plainly what does not work." },
  one: {
    demo: { h: "Request a demo", p: "Tell us how your team works today and we will show you the parts that matter." }, pilot: { h: "Ask about a pilot", p: "Tell us which platform you use and how many applications you handle. We will share what exists today and what does not yet." },
    problem: "The problem", does: "What it does", designed: "What it is designed to do", who: "Who it is for", changes: "What changes", expect: "What we expect it to change", today: "Where it stands today", talk: "Talk to us",
  },
  /** The concept of the Recruitment Intelligence Engine. Everything in it is made up and labelled so. */
  engine: {
    h: "Try the idea", p: "One vacancy, 212 applications. You choose what counts, and the engine shows who gives evidence for it, and why. You decide.", role: "Finance Analyst", total: (n: number | string) => `${n} applications`, criteria: "What counts for this role",
    found: (n: number | string) => (n === 1 ? "One application shows evidence for everything you chose." : `${n} applications show evidence for everything you chose.`), nothing: "Choose at least one criterion.", law: "The flatter the bar, the more evidence.", list: "Read first", bottom: "Show one from the bottom", top: "Back to the top", who: (n: string) => `Candidate ${n}`, why: (n: string) => `What Candidate ${n} shows`, met: (n: number | string, all: number | string) => `${n} of ${all}`,
    yes: "Shortlist", no: "Decline", undo: "Change my mind", shortlisted: "Shortlisted by you", declined: "Declined by you", decides: "The recruiter decides", hidden: "Kept out of matching: name, photo, age, gender", note: "Interface concept with sample data. The product is in development.",
    picture: "Interface concept: 212 bars, one for each application. The flatter a bar lies, the more evidence the application shows for what the recruiter chose. Below, one numbered candidate with the evidence for each criterion, a gap to ask about, and the choice to shortlist or decline.",
    /** Sample sentences for each criterion: evidence, and what is missing. */
    asks: [
      { name: "Monthly accounts", yes: [["Three years preparing monthly accounts", "CV, page 1"], ["Closes the books for a cooperative every month", "CV, page 2"], ["Writes \"bookkeeping\", which is the same work", "CV, page 1"], ["Monthly reports attached as an example", "Attachments"]], no: [["Accounts were prepared by a colleague", "CV, page 1"], ["Monthly accounts not shown", "Ask at the interview"]] },
      { name: "SQL for reports", yes: [["Uses SQL for reporting", "Work sample"], ["Certificate in SQL", "Attachments"], ["Built sales reports with SQL", "CV, page 2"], ["Writes \"database queries\", which is the same skill", "CV, page 1"]], no: [["SQL not mentioned", "Ask for a work sample"], ["Uses spreadsheets only", "CV, page 1"]] },
      { name: "English and French", yes: [["Works in English and French", "Application form"], ["Letters written in both languages", "Attachments"], ["Interprets between both languages", "Applied last year for another role"], ["School in French, degree in English", "CV, page 2"]], no: [["French at beginner level", "Application form"], ["French not mentioned", "Ask at the interview"]] },
      { name: "Payroll", yes: [["Runs the payroll for 40 people", "Reference letter"], ["Payroll course completed", "Attachments"], ["Prepared salaries for two years", "CV, page 1"], ["Checks the payroll of three branches", "CV, page 2"]], no: [["Payroll experience not shown", "Ask at the interview"], ["Payroll was done by another firm", "CV, page 1"]] },
    ],
    flow: [{ h: "Your recruitment platform", p: "Vacancies and applications stay where they are" }, { h: "Recruitment Intelligence Engine", p: "Reads, matches and searches past applicants" }, { h: "A shortlist with reasons", p: "Evidence and gaps for each candidate" }, { h: "The recruiter decides", p: "Agrees, disagrees or asks for more" }],
  },
};
