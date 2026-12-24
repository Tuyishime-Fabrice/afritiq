import raw from "../data/intakes.json";
/** Training calendar entries, edited at /admin/ or in src/data/intakes.json. Add real, confirmed dates only: { "programme": "applied-data-science", "starts": "2027-03-01", "ends": "2027-05-07", "format": "Hybrid", "place": "City or Online", "open": true } */
export interface Intake { programme: string; starts: string; ends: string; format: string; place: string; open: boolean }
export const intakes = (raw.intakes as Intake[]).slice().sort((a, b) => a.starts.localeCompare(b.starts));
export const upcoming = (now = new Date()) => intakes.filter((i) => i.ends >= now.toISOString().slice(0, 10));
