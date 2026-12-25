export const consultancy = {
  title: "Consultancy", description: "AFRITIQ Advisory helps organizations with AI strategy, data strategy, analytics, business intelligence, data governance, implementation and automation.",
  h: "Clear advice on data and AI, and help putting it to work.", lead: "For leaders who need to know what is worth doing, what it will take, and what to leave alone.", request: "Request a consultation", see: "See what we advise on",
  tangle: { comb: "Comb it for me", again: "Tangle it again", hint: "Or do it by hand: move across the tangle.", label: "Ideas in order", of: "{n} of 24 ideas in order", done: "All 24 ideas are in order: one to do first, four to leave alone.", picture: "Twenty-four tangled bars. Combed, they become a plan: twenty ideas in the order of their worth, the best one marked, and four that are better left alone.", how: "Twenty-four ideas about data and AI, as we often find them. We put them in order: what to do first, what can wait, and what to leave alone." },
  topics: {
    h: "What we advise on", p: "Six topics, each with the question that usually brings people to us. Mark the ones that sound like yours, and the form below already knows.", receive: "You receive", add: "This is our question", go: "Go to your request",
    items: [
      { id: "ai-strategy", name: "AI strategy", q: "Where would AI pay for itself, and where would it not?", p: "We look at the decisions and tasks in your organization, rank them by worth and risk, and say what to do first.", receive: "A costed roadmap your board can decide on" },
      { id: "data-strategy", name: "Data strategy", q: "Which data do we need, and who keeps it?", p: "We compare the data you have with the decisions you want to make, and plan how to close the gaps.", receive: "A plan for collecting, keeping and sharing data, with an owner for each part" },
      { id: "analytics", name: "Analytics", q: "What are our own records telling us?", p: "We turn the records you already hold into answers people can act on, for example where requests wait, and why.", receive: "Clear findings, the method, and a way to repeat them" },
      { id: "business-intelligence", name: "Business intelligence", q: "Why do two reports show two different numbers?", p: "We agree on one definition for every number and build dashboards around decisions.", receive: "Dashboards, definitions and training for your staff" },
      { id: "governance", name: "Data governance", q: "Who may see this record, for how long, and why?", p: "Clear ownership, rules for quality, and privacy in practice for the data you are responsible for.", receive: "Policies, an inventory of your data and a map of who owns what" },
      { id: "implementation", name: "Implementation and automation", q: "The supplier says it works. Does it work here?", p: "Independent support from the choice of a supplier to daily use, with needless steps removed on the way.", receive: "Test results on your own data, a launch plan and criteria for acceptance" },
    ],
  },
  steps: {
    h: "What happens after you write", p: "Four steps from the first message to finished work.",
    items: [
      { h: "You write to us", p: "The form below takes about three minutes. You receive a reference number straight away.", out: "No sales call before we have read it" },
      { h: "First conversation", p: "We ask about the decision, the people and the data. If we are not the right firm, we say so then.", out: "Usually by video or phone" },
      { h: "Written proposal", p: "Scope, method, timetable, price, what we need from you and what is left out.", out: "Yours to compare with others" },
      { h: "The work", p: "Short stages with a result at the end of each, so you can change direction without losing what came before.", out: "One named person responsible throughout" },
    ],
  },
  form: {
    order: "Every answer puts a part of the tangle in order.",
    h: "Request a consultation", p: "Tell us about the problem. We read every request before we reply.", points: ["Three short steps", "Your answers stay in this browser until you send them", "Please leave out confidential data. We can sign an agreement first if you need one."],
    step: (n: string) => `Step ${n} of 3`, needs: "What would you like help with?", every: "Choose everything that applies", area: "Choose at least one area.", unsure: "I am not sure yet", problem: "What problem or decision is behind this?", problemSay: "Describe the problem in a sentence or two.", plain: "A few plain sentences are enough. Please leave out confidential or personal data.",
    org: "Your organization", orgName: "Name of the organization", other: "Another sector", sector: "Sector",
    size: { l: "People in the organization", o: ["Fewer than 20", "20 to 100", "101 to 500", "More than 500"] }, timing: { l: "When would you like to start?", o: ["As soon as possible", "Within three months", "Later this year", "Exploring for now"] },
    data: { l: "Where is the data today?", o: ["Mostly on paper", "In spreadsheets", "In one or more systems", "In a data warehouse", "I am not sure"] }, budget: { l: "Budget", o: ["Already set", "Needs approval first", "We need help estimating it", "Prefer to discuss"] },
    reach: "How to reach you", role: "Your role", email: "Work email", phone: "Phone", back: "Back", next: "Continue", send: "Send request",
  },
  last: { h: "Not ready for a form?", p: "Write two lines about what is on your mind. That is enough for a first conversation." },
};
