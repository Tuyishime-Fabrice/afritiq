import { createHash } from "node:crypto";
import { emblem } from "./rays";

/** Runs in the head, before the first paint. The class `live` means: this visitor sees movement. Without it every page shows the still versions,
    also when a device asks for less motion or an old browser cannot keep up. `js` means that scripts run at all. A page that needs its script
    says `run` once it has it. If that does not happen within six seconds, both are taken back and the plain page appears. */
const first = `d.classList.add("js");setTimeout(function(){if(!d.classList.contains("run"))d.classList.remove("js","live")},6000);try{var k=null;try{k=localStorage.getItem("afritiq.movement")}catch(e){}if(!(k==="off"||(k!=="on"&&matchMedia("(prefers-reduced-motion:reduce)").matches)||!CSS.supports("height","1svh")||!window.IntersectionObserver||!window.ResizeObserver))d.classList.add("live")}catch(e){}`;

/** The iris. When a visitor asks for another page, 24 blades close over the old one and open on the new one. Each blade carries one ray, so that
    the closed iris is the emblem. It runs only with the browser's own page transitions: where they are missing, the page changes plainly. It is
    left out when somebody goes back or forward, and when movement is off. The old page stays in view until the new one is there: nobody waits
    for the iris, and it takes less than a second. `T` holds the times in seconds: closed, begin to open, open. */
const T = [0.38, 0.48, 0.9], rays = emblem(100).map((p) => p.split(/[ ,]/).map((v) => Math.round(+v * 10) / 10));
const iris = `addEventListener("pagereveal",function(e){var v=e.viewTransition,n=window.navigation&&navigation.activation;if(!v)return;v.ready.catch(function(){});if(!d.classList.contains("live")||(n&&n.navigationType==="traverse")){v.skipTransition();return}
var c=document.createElement("canvas"),g=c.getContext("2d"),W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,W>1400?1.5:2),X=W/2,Y=H/2,M=Math.hypot(X,Y)*1.03,S=Math.min(W,H)*.0017,A=${JSON.stringify(rays)},P=Math.PI,E=2*Math.sin(P/24),T=${JSON.stringify(T)};c.id="iris";d.classList.add("turning");c.width=W*q;c.height=H*q;d.appendChild(c);g.scale(q,q);
function mix(a,b,t){return Math.round(a+(b-a)*t)}
function draw(p,w){var r=(1-p)*M,z=(1-p)*w*1.1,o=Math.max(0,p*2.6-1.6),i,a,x,y,b,f,j;g.clearRect(0,0,W,H);for(i=0;i<24;i++){a=i*P/12-P/2+z;x=X+r*Math.cos(a);y=Y+r*Math.sin(a);b=a+P*11/24;f=a+P*13/24;g.beginPath();g.moveTo(x-Math.cos(f)*2,y-Math.sin(f)*2);g.lineTo(x+Math.cos(b-.004)*M*3,y+Math.sin(b-.004)*M*3);g.lineTo(x+Math.cos(f+.004)*M*3,y+Math.sin(f+.004)*M*3);g.closePath();j=i%2?1-o:0;g.fillStyle="rgb("+mix(0,11,j)+","+mix(38,58,j)+","+mix(0,28,j)+")";g.fill();if(p>.02&&o<1){g.globalAlpha=(1-o)*.9;g.strokeStyle="#07E476";g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(f)*r*E,y+Math.sin(f)*r*E);g.stroke();g.globalAlpha=1}}
if(o>0){g.fillStyle="#07E476";g.globalAlpha=Math.min(1,o*1.5);for(i=0;i<24;i++){a=i*P/12-P/2+z;g.save();g.translate(X+r*Math.cos(a),Y+r*Math.sin(a));g.rotate(z);g.scale(S,S);b=A[i];g.beginPath();g.moveTo(b[0],b[1]);for(j=2;j<8;j+=2)g.lineTo(b[j],b[j+1]);g.closePath();g.fill();g.restore()}g.globalAlpha=1}}
function s(t){return t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2}
draw(0,-1);v.ready.then(function(){var b=performance.now();(function f(){var t=(performance.now()-b)/1e3;if(t<T[1])draw(s(t/T[0]*.96+.04),-1);else draw(1-s((t-T[1])/(T[2]-T[1])),1);if(t<T[2])requestAnimationFrame(f);else c.style.visibility="hidden"})()},function(){});
setTimeout(function(){v.skipTransition()},1600);v.finished.finally(function(){c.remove();d.classList.remove("turning");dispatchEvent(new Event("turned"))})});`;

/** Tells the browser that pages change with the iris. It stands in the page itself: the browser drops the change of page if it meets a page whose rule has not arrived yet. */
export const turn = "@media(scripting:enabled) and (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}";
export const live = `(function(d){${first}\n${iris}})(document.documentElement)`;
/** The security policy allows this one inline script and this one inline rule by their fingerprints. */
const print = (s: string) => `sha256-${createHash("sha256").update(s).digest("base64")}` as const;
export const liveHash = print(live), turnHash = print(turn);
