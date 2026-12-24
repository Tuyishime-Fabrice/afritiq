export const solutions = {
  title: "AI solutions", description: "AFRITIQ Labs builds custom AI, machine learning, automation, data pipelines and business software, and tests every system before you rely on it.",
  h: "AI and software for work that has to get done.", lead: "AFRITIQ Labs designs, builds and tests technology around one task in your organization, then hands it over in working order.",
  describe: "Describe your project", see: "See what we build",
  lens: {
    h: "What the machine reads", p: "Four papers from an office desk. Move the lens over them: inside it you see what the software takes from each page, and the one number it asks a person to check.",
    note: "The papers are made up for this page.", handle: "Lens over the papers. Move it with the arrow keys, or press Enter for the next finding.", hint: "Drag the lens, or use the arrow keys.", all: "Read everything", back: "Back to the lens", record: "Read so far", of: (n: number, all: number) => `${n} of ${all} read`, check: "A person should look at this",
    /** Each line of a paper: its text, and what the machine calls it if it matters. `odd` is the number that needs a person. */
    papers: [
      { name: "Invoice 0417", lines: [{ t: "Invoice 0417", big: true }, { t: "Hilltop Stationers", is: "Supplier" }, { t: "40 boxes of paper, 12 toners" }, { t: "RWF 184,500", is: "Total" }, { t: "Due 14 March 2027", is: "Pay by" }, { t: "Thank you for your order." }] },
      { name: "Letter", lines: [{ t: "Dear Sir or Madam," }, { t: "our water pump has been" }, { t: "out of order since Monday", is: "Problem" }, { t: "and the clinic needs it" }, { t: "before the weekend.", is: "Needed" }, { t: "Lakeside health post", is: "From" }] },
      { name: "Visit report, form 3", lines: [{ t: "Visit report, form 3", big: true }, { t: "Farmers met: 26", is: "People met" }, { t: "Rain was late again this year." }, { t: "Most asked: seed prices", is: "Question" }, { t: "Next visit in April", is: "Next step" }] },
      { name: "Attendance, week 9", lines: [{ t: "Attendance, week 9", big: true }, { t: "Monday 41, Tuesday 39," }, { t: "Wednesday 42, Thursday 40," }, { t: "Friday 12", is: "Unusual number", odd: true }, { t: "Market day?" }] },
    ] as { name: string; lines: { t: string; is?: string; big?: boolean; odd?: boolean }[] }[],
  },
  build: {
    h: "What we build", p: "Seven kinds of work, built from the same 24 bars. Choose one to see what it does, an example, and what you receive.", example: "For example", receive: "You receive",
    items: [
      { id: "custom", name: "Custom AI", summary: "AI built around one specific task in your organization, trained and tested on your own data.", example: "Reading incoming letters or forms and sending each to the right desk.", receive: "A working system, a test report and training for your team", picture: "Many bars from the left meet in one open centre and leave in three directions." },
      { id: "learning", name: "Machine learning", summary: "Models that predict, classify or rank, with accuracy measured before anyone relies on them.", example: "Estimating next month's demand from past orders and seasons.", receive: "A documented model, its known limits and a monitoring plan", picture: "Columns rise and fall like past months. Three open ones show the months to come." },
      { id: "automation", name: "Automation", summary: "Repetitive steps handled by software, with people kept in charge of exceptions.", example: "Matching invoices to purchase orders and flagging only the mismatches.", receive: "An automated workflow with a full activity record", picture: "Bars run round in a circle. One leaves it and goes to a person." },
      { id: "apps", name: "AI applications", summary: "Web and mobile applications where AI does a clear job inside a tool people already understand.", example: "A search tool that answers staff questions from your own policies and shows the source.", receive: "A tested application, source code and user guides", picture: "A window with a question, an answer and the page it comes from." },
      { id: "integration", name: "Integration", summary: "AI connected to the systems you already run, so nobody has to copy data between screens.", example: "Adding document reading to an existing records system.", receive: "Secure connections, access rules and technical documentation", picture: "Two combs of bars slide into each other and become one block." },
      { id: "pipelines", name: "Data pipelines", summary: "Dependable paths that collect, clean and store data, so reports and models can be trusted.", example: "Bringing branch spreadsheets into one checked database every night.", receive: "Pipelines, quality checks and a data dictionary", picture: "Three streams of bars join, pass one gate and leave in order." },
      { id: "software", name: "Business software", summary: "Business systems designed for the people, connections and devices that will use them.", example: "A field data collection app that keeps working offline.", receive: "A maintained codebase, tests and deployment instructions", picture: "A board with three columns of work, from to do to done." },
    ],
  },
  stages: {
    h: "Five stages, and you can stop after any of them", p: "Each stage ends with something you can judge for yourself. Choose where you would stop, and see what you keep.", stop: "Stop after this stage", whole: "Go all the way", keep: "You keep", left: "Not started, not paid",
    items: [
      { h: "Frame", p: "We write down the decision or task, who owns it, and which mistakes would cost the most.", out: "A one-page brief to approve" },
      { h: "Check the data", p: "We look at what exists, how good it is and whether it may lawfully be used.", out: "A clear go, change or stop" },
      { h: "Prototype", p: "A small working version, tested on real examples with the people who will use it.", out: "Evidence, before the larger spend" },
      { h: "Pilot", p: "One team uses it in daily work while we measure results and fix what gets in the way.", out: "Measured results against the brief" },
      { h: "Hand over", p: "Deployment, documentation, training and an agreed plan for support.", out: "A system your team can run" },
    ],
  },
  products: { h: "Our own products", p: "We also develop products of our own. Each carries one of three labels, so you always know how far along it is.", go: "See our products" },
  last: { h: "Which task would you hand over first?", p: "Tell us what it is, who does it today and how long it takes. We will say whether software can help, and where it cannot." },
};
