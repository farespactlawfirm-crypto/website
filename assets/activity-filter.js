(()=>{"use strict";
const root=document.getElementById("activity-directory");if(!root)return;
const search=root.querySelector("#activity-search"),sector=root.querySelector("#activity-sector"),counter=root.querySelector("#activity-count"),rows=[...root.querySelectorAll("#activity-rows tr")];
if(!search||!sector||!counter||!rows.length)return;
const ar=document.documentElement.lang==="ar",tr=(en,a)=>ar?a:en,verified=new Set(["6201","6202","702","582","6209","822","6311","6312"]);
const normalize=s=>s.normalize("NFKD").toLowerCase().replace(/[\u064b-\u065f]/g,"").replace(/[أإآ]/g,"ا");
const selected=new Map(),limit=10,items=[];
const panel=root.querySelector("[data-activity-review]"),selection=panel?.querySelector("[data-selection]"),budget=panel?.querySelector("[data-budget]"),breakdown=panel?.querySelector("[data-breakdown]"),quote=panel?.querySelector("[data-activity-quote]"),clear=panel?.querySelector("[data-clear-selection]"),address=panel?.querySelector("[data-activity-address]"),partners=panel?.querySelector("[data-activity-partners]");
function buildQuote(list){const path=ar?"/ar-company-formation":"/company-formation";const act=list.length===1?list[0].code+" — "+list[0].name:"ISIC: "+list.map(e=>e.code).join(", ");const p=new URLSearchParams({service:"formation",activity:act.slice(0,140),activity_count:String(list.length),src:ar?"ownership-ar":"ownership-en"});if(address?.value)p.set("address",address.value);if(window.PACTEstimate?.validCount(partners?.value))p.set("partner_count",partners.value);return path+"?"+p.toString()+"#request";}
function money(n){return ar?n.toLocaleString("en-US")+" د.ب":"BHD "+n.toLocaleString("en-US");}
function refreshSelection(){
 if(!panel)return;const list=[...selected.values()],n=list.length;
 selection.textContent=n?list.map(e=>e.code+" — "+e.name).join(" · "):tr("No activities selected","لم تختر أي نشاط بعد");
 const estimate=window.PACTEstimate?.estimate(n,partners?.value,address?.value);
 const countVerified=list.filter(e=>verified.has(e.code)).length;
 const detail=n?tr("Activity approval details checked: ","تفاصيل الموافقات المدققة: ")+countVerified+" / "+n+". "+tr("Review each official card; do not treat unlisted fees as zero.","راجع البطاقة الرسمية لكل نشاط؛ الرسوم غير المدرجة ليست صفراً بالضرورة."):"";
 if(window.PACTEstimate)window.PACTEstimate.render(panel,estimate,address?.value,detail);
 quote.href=n?buildQuote(list):ar?"/ar-company-formation#request":"/company-formation#request";quote.setAttribute("aria-disabled",String(!n));quote.tabIndex=n?0:-1;clear.disabled=!n;
 items.forEach(e=>{e.checkbox.checked=selected.has(e.code);e.checkbox.disabled=selected.size>=limit&&!selected.has(e.code);e.quickQuote.href=buildQuote([e]);});
}
function render(){const term=normalize(search.value.trim());let n=0;items.forEach(e=>{const show=(!term||normalize(e.searchText).includes(term))&&(!sector.value||e.row.dataset.sector===sector.value);e.row.hidden=!show;if(show)n++});counter.textContent=ar?n+" من "+rows.length+" نشاطاً":n+" of "+rows.length+" activities";}
rows.forEach(row=>{const code=row.cells[0]?.textContent.trim(),cell=row.cells[1];if(!code||!cell)return;const official=cell.querySelector(".activity-official-link");official?.remove();const name=cell.textContent.trim().replace(/\s+/g," "),english=cell.querySelector('[lang="en"]')?.textContent.trim()||name;
 const e={code,name:ar?(cell.firstChild?.nodeType===3?cell.firstChild.textContent.trim():english):english,searchText:code+" "+name,row};
 const actions=document.createElement("div");actions.className="activity-action-row";
 const label=document.createElement("label"),checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.setAttribute("aria-label",tr("Select ","اختر ")+code+" "+e.name);label.append(checkbox,document.createTextNode(tr("Select","اختر")));actions.append(label);e.checkbox=checkbox;
 checkbox.addEventListener("change",()=>{if(checkbox.checked&&selected.size<limit)selected.set(code,e);else selected.delete(code);refreshSelection()});
 if(official)actions.append(official);
 if(verified.has(code)){const v=document.createElement("a");v.href="#activity-"+code;v.className="activity-verified-tag";v.textContent=tr("Verified details","تفاصيل موثقة");actions.append(v)}else{const v=document.createElement("span");v.textContent=tr("Approval fees: review required","رسوم الترخيص: تحتاج مراجعة");actions.append(v)}
 const quick=document.createElement("a");quick.href=buildQuote([e]);quick.textContent=tr("Request quote →","اطلب عرض أتعاب ←");actions.append(quick);e.quickQuote=quick;
 cell.append(actions);items.push(e);
});
clear?.addEventListener("click",()=>{selected.clear();refreshSelection()});address?.addEventListener("change",refreshSelection);partners?.addEventListener("input",refreshSelection);
quote?.addEventListener("click",ev=>{if(!selected.size)ev.preventDefault()});
search.addEventListener("input",render);sector.addEventListener("change",render);refreshSelection();render();
})();