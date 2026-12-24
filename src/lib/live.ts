import { createHash } from "node:crypto";
/** Runs in the head, before the first paint. The class `live` means: this visitor sees movement. Without it every page shows the still versions,
    also when a device asks for less motion or an old browser cannot keep up. `js` means that scripts run at all. A page that needs its script
    says `run` once it has it. If that does not happen within six seconds, both are taken back and the plain page appears. */
export const live = `(function(d){d.classList.add("js");setTimeout(function(){if(!d.classList.contains("run"))d.classList.remove("js","live")},6000);try{var k=null;try{k=localStorage.getItem("afritiq.movement")}catch(e){}if(k==="off"||(k!=="on"&&matchMedia("(prefers-reduced-motion:reduce)").matches)||!CSS.supports("height","1svh")||!window.IntersectionObserver||!window.ResizeObserver)return;d.classList.add("live")}catch(e){}})(document.documentElement)`;
/** The security policy allows this one inline script by its fingerprint. */
export const liveHash = `sha256-${createHash("sha256").update(live).digest("base64")}` as const;
