export const contact = {
  title: "Contact", description: "Contact AFRITIQ Technologies about a project, a website, a consultation, training, a product demonstration or a partnership.",
  h: "Tell us what you are working on.", lead: "Choose a subject and your message goes straight to the right people.", /** How many working days a reply may take. The number lies in src/data/site.json. */ reply: (days: number) => ` We reply within ${["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][days] ?? days} working ${days === 1 ? "day" : "days"}.`,
  direct: "Write directly", departments: { general: "General inquiries", website: "AI-powered websites", consultancy: "Consultancy", training: "Training", demo: "Product demonstrations", partnership: "Partnerships" } as Record<string, string>, details: "Company details", open: "Details in square brackets are being confirmed.",
  sent: { title: "Message sent", description: "Your message to AFRITIQ has been sent.", h: "Your message has been sent.", p: "We will reply to the email address you gave.", home: "Back to the home page" },
};
export const missing = {
  title: "Page not found", description: "This page does not exist.", h: "There is no page here.", lead: "The address may have changed, or the link may be incomplete. The robot arm is looking for it.", looks: "The arm lifts one page after the other and puts it back.", steer: "Steer the arm.",
  near: "Were you looking for one of these?", all: "Or start from one of our main pages", contact: "Contact", found: "This one comes closest",
};
export const legal = { on: "On this page" };
