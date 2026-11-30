"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
function world(){
  const events=new Map(),attrs=new Map([["data-ylg-enabled","true"],["data-ylg-motion","on"]]),dragAttrs=new Map(),runs=[];
  const listen=(k,f)=>{if(!events.has(k))events.set(k,new Set());events.get(k).add(f)},unlisten=(k,f)=>events.get(k)?.delete(f);
  const drag={setAttribute:(k,v)=>dragAttrs.set(k,v),removeAttribute:k=>dragAttrs.delete(k)};
  const svg={animate(frames,opts){const r={frames,opts,cancel(){this.cancelled=true;this.oncancel?.()}};runs.push(r);return r}};
  const button={querySelector:()=>svg};let reduced=false;
  const document={hidden:false,documentElement:{getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)},addEventListener:listen,removeEventListener:unlisten};
  const root={document,matchMedia:()=>({matches:reduced}),addEventListener:listen,removeEventListener:unlisten};root.window=root;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../src/content/micro-interactions.js"),"utf8"),root);root.YLG_MICRO.init();
  return{root,document,attrs,dragAttrs,runs,events,reduce(){reduced=true},emit(k,extra={}){for(const f of [...events.get(k)||[]])f({button:0,target:{closest:s=>s===".ytp-play-button"?button:drag},...extra})}};
}
let count=0;function test(name,fn){fn();count++;console.log("PASS "+name)}
test("drag releases on up/cancel/blur/navigation/hidden page without consuming events",()=>{
  for(const k of ["pointerup","pointercancel","blur","yt-navigate-start","pagehide","visibilitychange"]){const w=world();w.emit("pointerdown");assert.equal(w.dragAttrs.get("data-ylg-dragging"),"1");w.document.hidden=true;w.emit(k);assert.equal(w.dragAttrs.size,0);assert.equal(w.attrs.has("data-ylg-scrubbing"),false)}
});
test("drag tracking survives motion off and reduced motion; disabled and secondary buttons are ignored",()=>{
  for(const key of ["data-ylg-enabled"]){const w=world();w.attrs.set(key,"off");w.emit("pointerdown");assert.equal(w.dragAttrs.size,0)}
  const a=world();a.reduce();a.emit("pointerdown");assert.equal(a.dragAttrs.get("data-ylg-dragging"),"1");
  const off=world();off.attrs.set("data-ylg-motion","off");off.emit("pointerdown");assert.equal(off.attrs.get("data-ylg-scrubbing"),"1");off.emit("pointerup");assert.equal(off.attrs.has("data-ylg-scrubbing"),false);
  const b=world();b.emit("pointerdown",{button:2});assert.equal(b.dragAttrs.size,0);
});
test("play icon feedback is bounded, restarts safely and leaves native transform alone",()=>{
  const w=world();w.emit("click");const old=w.runs[0];w.emit("click");assert.equal(old.cancelled,true);assert.equal(w.runs[1].opts.duration,140);assert.equal(Object.hasOwn(w.runs[1].frames[0],"transform"),false);
  w.root.YLG_MICRO.teardown();assert.equal(w.runs[1].cancelled,true);
});
test("init is idempotent and teardown clears drag state and all listeners",()=>{
  const w=world();w.root.YLG_MICRO.init();w.emit("pointerdown");w.root.YLG_MICRO.teardown();assert.equal(w.dragAttrs.size,0);assert.equal([...w.events.values()].reduce((n,s)=>n+s.size,0),0);
});
test("volume GPU lockstep animates ::before scaleX, slider tuck, siblings, mid-flight reversal, and cleans up",()=>{
  const events=new Map(),attrs=new Map([["data-ylg-enabled","true"],["data-ylg-motion","on"]]),ctrlAttrs=new Map(),areaAttrs=new Map(),areaStyle=new Map(),panelStyle=new Map(),timers=new Map();
  let nextTimer=1,hovered=false,panelWidth=0,pillMatrix="none";
  const listen=(k,f)=>{if(!events.has(k))events.set(k,new Set());events.get(k).add(f)},unlisten=(k,f)=>events.get(k)?.delete(f);
  const animList=[];
  const mkAnim=(name)=>(frames,opts)=>{
    let prog=0.5;
    const r={name,frames,opts,effect:{getComputedTiming:()=>({progress:prog})},setProgress(p){prog=p},cancel(){this.cancelled=true;this.oncancel?.()}};
    animList.push(r);return r;
  };
  const controls={setAttribute:(k,v)=>ctrlAttrs.set(k,v),removeAttribute:k=>ctrlAttrs.delete(k)};
  const icon={getBoundingClientRect:()=>({width:40})};
  const slider={animate:mkAnim("slider")};
  const panel={
    style:{setProperty:(k,v)=>panelStyle.set(k,v),removeProperty:k=>panelStyle.delete(k)},
    setAttribute(){},removeAttribute(){}
  };
  const timeSibling={animate:mkAnim("time"),nextElementSibling:null};
  const area={
    isConnected:true,
    nextElementSibling:timeSibling,
    style:{setProperty:(k,v)=>areaStyle.set(k,v),removeProperty:k=>areaStyle.delete(k)},
    setAttribute:(k,v)=>areaAttrs.set(k,v),
    removeAttribute:k=>areaAttrs.delete(k),
    matches:s=>s===":hover"?hovered:false,
    contains:()=>false,
    closest:s=>s===".ytp-volume-area"?area:s===".ytp-left-controls"?controls:null,
    querySelector:s=>s===".ytp-volume-icon"?icon:s===".ytp-volume-panel"?panel:s===".ytp-volume-slider"?slider:null,
    getBoundingClientRect:()=>({width:hovered||panelStyle.has("width")?111:40})
  };
  const document={hidden:false,documentElement:{getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)},addEventListener:listen,removeEventListener:unlisten};
  const root={
    document,matchMedia:()=>({matches:false}),addEventListener:listen,removeEventListener:unlisten,
    setTimeout:(fn,ms)=>{const id=nextTimer++;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),
    requestAnimationFrame:fn=>{fn();return 1;},cancelAnimationFrame(){},
    getComputedStyle:(el,pseudo)=>{
      if(pseudo==="::before")return{transform:pillMatrix};
      if(el===panel)return{width:(hovered||panelStyle.has("width")?52:panelWidth)+"px",marginRight:"19px",marginLeft:"0px"};
      return{direction:"ltr"};
    }
  };
  root.window=root;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../src/content/micro-interactions.js"),"utf8"),root);
  root.YLG_MICRO.init();
  const fire=(type)=>{for(const f of [...events.get(type)||[]])f({type,pointerType:"mouse",target:area,relatedTarget:null});};

  // 1) Hover open activates GPU ::before phase + slider + sibling translateX immediately (zero clipPath)
  hovered=true;fire("pointerover");
  assert.equal(ctrlAttrs.get("data-ylg-volume-anim"),"1");
  assert.equal(areaAttrs.get("data-ylg-vol-phase"),"open");
  assert.equal(areaStyle.get("--ylg-vol-s0"),(40/111).toFixed(4));
  assert.equal(areaStyle.get("--ylg-vol-dur"),"260ms");
  assert.equal(animList.length,2);
  assert.equal(animList[0].name,"slider");
  assert.equal(animList[1].frames[0].transform,"translateX(-71.0px)");

  // 2) Hover out holds panel width inline, sets close phase, and tucks slider opacity to 0 early
  animList[0].setProgress(1);
  animList[0].onfinish();
  assert.equal(areaAttrs.has("data-ylg-vol-phase"),false);
  hovered=false;fire("pointerout");
  assert.equal(panelStyle.get("width"),"52px");
  assert.equal(panelStyle.get("margin-right"),"19px");
  assert.equal(areaAttrs.get("data-ylg-vol-phase"),"close");
  assert.equal(areaStyle.get("--ylg-vol-s0"),"1.0000");
  assert.equal(areaStyle.get("--ylg-vol-s1"),(40/111).toFixed(4));
  const closeHead=animList[2];
  assert.equal(closeHead.opts.fill,"forwards");
  assert.equal(closeHead.frames[1].opacity,0);
  assert.equal(closeHead.frames[1].offset,0.42);
  assert.equal(animList[3].frames[1].transform,"translateX(-71px)");

  // 3) Mid-flight re-hover cancels close, releases held width, reads live ::before matrix, and reverses cleanly
  pillMatrix="matrix(0.68, 0, 0, 1, 0, 0)";
  closeHead.setProgress(0.5);
  hovered=true;fire("pointerover");
  assert.equal(closeHead.cancelled,true);
  assert.equal(panelStyle.size,0);
  assert.equal(areaAttrs.get("data-ylg-vol-phase"),"open");
  assert.equal(areaStyle.get("--ylg-vol-s0"),"0.6800");
  pillMatrix="none";

  // 4) Complete close releases inline width and clears GPU phase & animations
  animList[4].setProgress(1);
  animList[4].onfinish();
  hovered=false;fire("pointerout");
  const finalClose=animList[6];
  assert.equal(panelStyle.get("width"),"52px");
  finalClose.onfinish();
  assert.equal(panelStyle.size,0);
  assert.equal(areaAttrs.has("data-ylg-vol-phase"),false);
  assert.equal(areaStyle.size,0);

  // 5) Teardown clears pending timer, attribute, held styles, GPU phase, and listeners
  hovered=true;fire("pointerover");hovered=false;fire("pointerout");
  root.YLG_MICRO.teardown();
  assert.equal(panelStyle.size,0);
  assert.equal(areaAttrs.size,0);
  assert.equal(areaStyle.size,0);
  assert.equal(ctrlAttrs.size,0);
  assert.equal(timers.size,0);
  assert.equal([...events.values()].reduce((n,s)=>n+s.size,0),0);
});
console.log(count+" micro interaction regression groups passed (VM; no render claim)");
