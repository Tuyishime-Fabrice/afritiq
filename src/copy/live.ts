/** Words that scripts write: in the pictures, on buttons that change, and beside the fields of a form. They travel with the scripts, so there are few.
    In the browser the language is that of the page. While the site is being built, the still pictures ask for theirs with `speak`. */
const en = {
  // the network on Home: made-up examples
  questions: [
    { ask: "Is this invoice correct?", from: ["Order", "Delivery note", "Invoice"], to: ["Pay", "Check", "Reject"], answer: "Check it first. The order says 40 boxes, the invoice says 44. Your accountant decides." },
    { ask: "Who should read this letter?", from: ["Sender", "Subject", "Tone"], to: ["Finance", "Water team", "Archive"], answer: "The water team, today. The letter reports a broken pump at a clinic. You can send it elsewhere." },
    { ask: "Will we run out before Friday?", from: ["Stock", "Orders", "Past weeks"], to: ["Flour", "Rice", "Oil"], answer: "Flour, probably on Thursday. An order is ready for you to approve or change." },
  ],
  // the conversation that rises out of the phone, two short lines each
  chat: [["Is there a room", "for Friday?"], ["Yes, two are free.", "Shall I show them?"], ["May I send you", "our weekend offers?"]], assistant: "AI assistant", yes: "Yes, please", no: "No",
  first: "Do this first", alone: "Leave alone",
  // the twelve small worlds
  today: "Today", late: "Late", wheel: ["Monitoring", "Evaluation", "Accountability", "Learning"], odd: "Why this one?",
  part: { projects: "Make the task late.", content: "Tap the picture to play it again.", leaders: "Turn the needle.", education: "Run along the shelf.", robotics: "Steer the arm." },
  // buttons that change
  pause: "Pause", goOn: "Go on", again: "Play again", onTime: "on time", daysLate: (n: number) => `${n} ${n > 1 ? "days" : "day"} late`, ofTwelve: (n: number) => `${n} of 12`,
  soundOn: "Turn sound on", soundOff: "Turn sound off", movesOn: "Turn movement on", movesOff: "Turn movement off",
  // forms
  said: { valueMissing: "Fill in this field.", typeMismatch: "Enter an email address like name@company.com.", tooShort: "Add a little more detail." },
  tick: "Tick the box so we may use these details to reply to you.", sending: "Sending", listed: "You're on the list.", sent: "Your message has been sent.", reference: (ref: string) => `Your reference is ${ref}. We will reply to the email address you gave.`,
  asking: "You are asking about: ", forOrg: (org: string) => `For ${org}.`,
  wrong: "Something went wrong. Please try again.", offline: "We could not reach the server. Check your connection and try again. What you typed is still here.",
};
export type Words = typeof en;
const all: Record<string, Words> = { en };
export let W: Words = all[typeof document === "undefined" ? "en" : document.documentElement.lang] ?? en;
export const speak = (lang = "en") => { W = all[lang] ?? en; };
