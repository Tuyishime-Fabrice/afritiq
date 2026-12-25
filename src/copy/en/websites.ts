/** One line of a sample conversation: what a visitor asks, what the assistant says, and what kind of answer it is.
    `page`: answered from a page of the website. `pass`: the assistant does not know and passes the question on. `offer`: it asks before it sends anything. */
export interface Sample { q: string; a: string; kind: "page" | "pass" | "offer"; page?: number }
export interface Kind { id: string; name: string; nav: string[]; h: string; p: string; b: string; chat: Sample[] }
export const websites = {
  title: "AI-powered websites", description: "Websites with an AI chatbot that serves your customers at any hour, guides them to the right page and supports your marketing.",
  h: "Websites that answer.", lead: "AFRITIQ Labs builds websites with an AI chatbot that serves your customers at any hour, guides them to the right page and supports your marketing.",
  picture: "A website on a phone. A visitor asks for a room, the AI assistant answers and asks whether it may send an offer.",
  builder: {
    h: "Watch yours build itself", p: "Type the name of your business, choose what it does, and ask the assistant a question.", name: "Name of your business", sample: "Baobab House", unnamed: "Your business", sector: "What it is", build: "Build it", phone: "Show it on a phone", computer: "Show it on a computer", request: "Ask for a website like this",
    asks: "Ask the assistant", assistant: "AI assistant", hello: "Hello. I am an AI. Ask me about", yes: "Yes, please", no: "No, thank you", thanks: "Thank you. You can stop them at any time.", fine: "Of course. I will not send anything.", passed: "Passed on. You get an answer from a person.",
    owner: "What the owner sees", ownerEmpty: "Ask a question, and it appears here.", from: "Answered from the page", gap: "Not on the website yet. Passed to a person", offers: "Wants to hear from us", refused: "Does not want offers", waiting: "Asked for permission", note: "Everything in this example is made up. A real website is designed with you and tested on your own questions.",
    built: (name: string, kind: string) => `A website for ${name} is ready: ${kind}.`, shown: { phone: "Shown on a phone.", computer: "Shown on a computer." },
  },
  kinds: [
    { id: "hotel", name: "A hotel", nav: ["Rooms", "Breakfast", "Find us"], h: "A quiet room, close to everything.", p: "See the free rooms and book in two minutes.", b: "Find a room", chat: [
      { q: "Do you have a room for Friday?", a: "Yes, two are free. Shall I show them?", kind: "page", page: 0 }, { q: "Can I bring my dog?", a: "I do not know that. Shall I ask the reception for you?", kind: "pass" }, { q: "Do you have any offers?", a: "Two nights for the price of one in the rainy season. May I send you our offers?", kind: "offer" }] },
    { id: "shop", name: "A shop", nav: ["Fresh food", "Household", "Delivery"], h: "Everything on your list, brought to your door.", p: "Order online or send a photo of your list.", b: "Start an order", chat: [
      { q: "Do you deliver on Sundays?", a: "Yes, until two in the afternoon. Shall I open the delivery page?", kind: "page", page: 2 }, { q: "Can you pack a basket as a gift?", a: "I do not know that. Shall I ask the shop for you?", kind: "pass" }, { q: "What is cheaper this week?", a: "Rice and cooking oil. May I send you the offers every week?", kind: "offer" }] },
    { id: "school", name: "A school", nav: ["Nursery", "Primary", "Fees"], h: "Where children ask questions.", p: "Visit a class, meet the teachers and apply online.", b: "Plan a visit", chat: [
      { q: "What are the fees for primary?", a: "They are on the fees page, term by term. Shall I open it?", kind: "page", page: 2 }, { q: "Is there a bus from our street?", a: "I do not know that. Shall I ask the office for you?", kind: "pass" }, { q: "Can we visit the school?", a: "Yes, there is an open day each month. May I write to you before the next one?", kind: "offer" }] },
    { id: "clinic", name: "A clinic", nav: ["Services", "Opening hours", "Find us"], h: "Book a time. Skip the queue.", p: "Choose a time and get a reminder on your phone.", b: "Book a time", chat: [
      { q: "Are you open on Saturday?", a: "Yes, in the morning. Would you like to see the free times?", kind: "page", page: 1 }, { q: "Which medicine should I take?", a: "I cannot advise on medicine. Shall I ask a nurse to call you?", kind: "pass" }, { q: "Do you have check-up days?", a: "Yes, twice a month. May I remind you before the next one?", kind: "offer" }] },
    { id: "ngo", name: "An organization", nav: ["Projects", "Reports", "Take part"], h: "See where the support goes.", p: "Follow each project from the plan to the result.", b: "See the projects", chat: [
      { q: "Where are last year's results?", a: "In the report. Page four has the summary. Shall I open it?", kind: "page", page: 1 }, { q: "What did the new well cost?", a: "The report does not say. Shall I ask the project team for you?", kind: "pass" }, { q: "How can I help?", a: "With your time or a donation. May I send you our news four times a year?", kind: "offer" }] },
  ] as Kind[],
  does: { h: "What such a website does", items: [
    ["Answers questions", "Customers ask in their own words, at any hour, and get an answer taken from your own pages."],
    ["Guides visitors", "It leads people to the right page, product or form, so they find what they came for."],
    ["Supports your marketing", "It asks visitors whether they want your offers, and sends them only to people who say yes."],
    ["Speaks several languages", "Visitors read and ask in the languages you choose."],
    ["Shows you what people ask", "You see the questions that come up most, and what your website does not answer yet."],
    ["Fits every screen", "One website for the phone in a hand and the screen on a desk."],
  ] },
  never: { h: "What it never does", items: [["It never pretends to be a person.", "It says that it is an AI, in its first sentence and beside every answer."], ["It never invents an answer.", "When it does not know, it says so and passes the question to you."]] },
  form: {
    h: "Ask for your website", p: "Tell us who your customers are and what they ask most. We reply with questions, an outline and a price.", business: "Name of your business or organization", businessSay: "Enter the name of your business or organization.", sector: "What it is", other: "Something else", site: "Address of your present website", siteHint: "If you have one.",
    wants: "What should it do?", every: "Choose everything that applies", options: ["Answer customers' questions", "Take bookings or orders", "Show products or services", "Support our marketing", "Speak more than one language", "I am not sure yet"], message: "What do your customers ask most?", messageSay: "Tell us in a sentence or two what the website should do.", hint: "A few plain sentences are enough. Please leave out confidential data.", send: "Send request",
  },
  last: { h: "Not sure you need a new website?", p: "Send us the address of the one you have. We will tell you whether an assistant can be added to it." },
};
/** Ask AFRITIQ, and the training finder that stands in its place while there is no key. */
export const ask = {
  h: "Ask AFRITIQ", lead: "Our own small assistant. It answers questions about our services and trainings, and only from the text of this website.",
  rules: ["It is an AI and says so.", "It names the page it used.", "When it does not know, it offers our contact form.", "It keeps nothing you write, unless you send it to us yourself."],
  ring: "When it does not know, one ray stays open. That one is a person.",
  label: "Your question", hint: "Your question goes to an AI provider to be answered. Please leave out personal and confidential details.", send: "Ask", stop: "Stop", thinking: "Reading the website", try: "For example", examples: ["Which training fits an accountant?", "Can we stop a project halfway?", "What does a consultation cost?"],
  you: "You", it: "AFRITIQ assistant (AI)", from: "From the page", unknown: "I could not find that on this website.", then: "A person can answer it.", contact: "Ask a person", pass: "Send this conversation to a person", carried: "My conversation with the AI assistant", clear: "Clear", failed: "The assistant cannot answer right now. The contact form reaches a person.", limit: "The assistant has reached its limit for today. The contact form reaches a person.", long: "Keep your question under 500 characters.", empty: "Type a question first.",
  finder: {
    h: "Which training fits you?", lead: "Three questions, one or two suggestions. No AI here, only a short list of rules you can check.", of: (n: number) => `Question ${n} of 3`, back: "Back", again: "Start again", fits: "This fits you", also: "This could fit too", because: "Because you said", see: "See the training", ring: "Each training has two of the 24 rays. The ones that fit less go dark.", list: "What fills most of your working day, and the training that fits it:",
    questions: [
      { q: "What fills most of your working day?", o: { money: "Accounts, sales and daily operations", projects: "Planning and following projects", lead: "Leading people and deciding", numbers: "Numbers, tables and reports", teach: "Teaching, studying or research", media: "Writing, design and marketing", guests: "Guests, travel and events", build: "Machines, sensors and electronics", start: "Starting something of my own" } as Record<string, string> },
      { q: "How well do you know data and AI?", o: { new: "I am just starting", some: "I use spreadsheets and have tried AI", much: "I work with data tools every day" } as Record<string, string> },
      { q: "What should be different afterwards?", o: { time: "Less routine work", trust: "Reports that people trust", ideas: "A new service or business", rules: "Clear rules for using AI", basics: "A solid first understanding" } as Record<string, string> },
    ],
  },
};
