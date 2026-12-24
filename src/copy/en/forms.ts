/** Texts of the forms. The answers of the server are here too, so that both say the same. */
export const forms = {
  types: { general: "General inquiry", website: "AI-powered website", consultancy: "Consultancy request", training: "Training", demo: "Product demonstration", partnership: "Partnership proposal", newsletter: "Newsletter sign-up" },
  about: "What is your message about?", optional: "(optional)", trap: "Website", choose: "Choose",
  person: { name: "Your name", nameSay: "Enter your name.", email: "Email address", emailSay: "Enter an email address like name@company.com.", org: "Organization", orgSay: "Enter your organization's name.", country: "Country" },
  consent: "AFRITIQ may use these details to reply to me. They are not added to any mailing list.", how: "How we handle your information",
  message: "Message", messageSay: "Write a short message.", send: "Send message", rays: "Every finished field lights two of the 24 rays.",
  consult: { p: "Our consultation form asks a few more questions,", rest: "so the first conversation starts from your problem and not from our brochure.", open: "Open the consultation form" },
  site: { p: "Our form for websites asks a few more questions,", rest: "so we can answer with an outline and not only with a greeting.", open: "Open the form for websites" },
  training: { which: "Training", unsure: "Not sure yet", team: "Training for our whole team", learners: "Number of learners", count: ["Just me", "2 to 10", "11 to 30", "More than 30"], format: "Preferred format", formats: ["No preference", "Online", "In person", "Hybrid"] },
  demo: { product: "Product" },
  partner: { kind: "Kind of partnership", kinds: ["Technology or product", "Research or university", "Training delivery", "Public sector or development programme", "Investment", "Something else"] },
  /** The confirmation by email, if it is switched on. */
  acknowledge: (ref: string, tagline: string) => ({ subject: `We have your message (${ref})`, text: `Hello,\n\nYour message has reached AFRITIQ Technologies. Your reference is ${ref}. A member of the team will read it and reply to this address.\n\nIf you did not write to us, you can ignore this email.\n\nAFRITIQ Technologies\n${tagline}` }),
  /** What the server says when something is wrong. */
  server: {
    long: (max: number) => `Keep this under ${max} characters.`, email: "Enter an email address like name@company.com.", tick: "Tick the box so we may use these details to reply to you.", name: "Enter your name.", org: "Enter your organization's name.",
    sentence: "Tell us a little more, at least a sentence.", problem: "Describe the problem in a sentence or two.", partner: "Outline the partnership in a sentence or two.", site: "Tell us in a sentence or two what the website should do.", area: "Choose at least one area.", product: "Choose a product.", business: "Enter the name of your business or organization.", type: "Choose what your message is about.",
    check: "Please check your message", back: "Use your browser's Back button. What you typed is still there.", some: "Some details need attention.", big: "That message is too long to send.", unread: "The form could not be read. Please try again.",
    many: (email: string) => `Many messages have already come from this connection. Wait ten minutes, or write to ${email}.`, unset: (email: string) => `Our form is not connected yet. Please write to ${email} instead.`, failed: (email: string) => `Your message did not go through. Nothing you typed is lost: try again, or write to ${email}.`,
  },
};
