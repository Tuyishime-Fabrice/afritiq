import raw from "../data/intakes.json";
/** Training calendar entries, edited at /admin/ or in src/data/intakes.json. Add real, confirmed dates only: { "training": "ai-for-meal", "starts": "2027-03-01", "ends": "2027-03-05", "format": "Hybrid", "place": "City or Online", "open": true } */
export interface Intake { training: string; starts: string; ends: string; format: string; place: string; open: boolean }
/** How a course is given, in the three words that search engines know. */
export const mode = (format: string) => { const online = /online/i.test(format); return /hybrid|blended/i.test(format) || (online && /person|site/i.test(format)) ? "Blended" : online ? "Online" : "Onsite"; };
export const intakes = (raw.intakes as Intake[]).slice().sort((a, b) => a.starts.localeCompare(b.starts));
export const upcoming = (now = new Date()) => intakes.filter((i) => i.ends >= now.toISOString().slice(0, 10));
