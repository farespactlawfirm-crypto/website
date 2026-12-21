(()=>{"use strict";
const root=document.getElementById("activity-directory");if(!root)return;
const search=root.querySelector("#activity-search"),sector=root.querySelector("#activity-sector"),counter=root.querySelector("#activity-count"),rows=[...root.querySelectorAll("#activity-rows tr")];
if(!search||!sector||!counter||!rows.length)return;
const ar=document.documentElement.lang==="ar",tr=(en,a)=>ar?a:en,verified=new Set(["6201","6202","702"]);
const normalize=s=>s.normalize("NFKD").toLowerCase().replace(/[\u064b-\u065f]/g,"").replace(/[أإآ]/g,"ا");
const selected=new Map(),limit=10,items=[];
const panel=root.querySelector("[data-activity-review]"),selection=panel?.querySelector("[data-selection]"),budget=panel?.querySelector("[data-budget]"),breakdown=panel?.querySelector("[data-breakdown]"),quote=panel?.querySelector("[data-activity-quote]"),clear=panel?.querySelector("[data-clear-selection]"),address=panel?.querySelector("[data-activity-address]");
function buildQuote(list){const path=ar?"/ar-company-formation":"/company-formation";const act=list.length===1?list[0].code+" — "+list[0].name:"ISIC: "+list.map(e=>e.code).join(", ");const p=new URLSearchParams({service:"formation",activity:act.slice(0,140),activity_count:String(list.length),src:ar?"ownership-ar":"ownership-en"});if(address?.value)p.set("address",address.value);return path+"?"+p.toString()+"#request";}
function money(n){return ar?n.toLocaleString("en-US")+" د.ب":"BHD "+n.toLocaleString("en-US");}
function refreshSelection(){
 if(!panel)return;const list=[...selected.values()],n=list.length;
 selection.textContent=n?list.map(e=>e.code+" — "+e.name).join(" · "):tr("No activities selected","لم تختر أي نشاط بعد");
 const activityFee=n?100+100*Math.max(0,n-3):0, addAddress=address?.value==="needed";
 if(n===1&&verified.has(list[0].code)){budget.textContent=tr("Illustrative establishment budget: ","ميزانية التأسيس التقديرية: ")+money(836+(addAddress?470:0));breakdown.textContent=tr("Legal fees from BHD 500; estimated registration expenses BHD 336, including verified BHD 10 municipal approval. "+(addAddress?"Initial address budget BHD 470 includes a refundable BHD 100 deposit, subject to conditions. ":"")+"Actual fees and eligibility must be confirmed. This is not a final quotation; capital, visas, recurring expenses and additional approvals are excluded.","أتعاب قانونية من 500 د.ب ومصروفات تسجيل تقديرية 336 د.ب، منها رسم موافقة البلدية المؤكد 10 د.ب. "+(addAddress?"ميزانية العنوان الأولية 470 د.ب تشمل تأميناً قابلاً للاسترداد 100 د.ب وفق الشروط. ":"")+"يجب تأكيد الرسوم الفعلية والأهلية. ليس هذا عرضاً نهائياً؛ ولا يشمل رأس المال أو التأشيرات أو المصروفات المتكررة أو الموافقات الإضافية.");}
 else if(n){budget.textContent=tr("Standard MOIC activity charge (where applicable): ","رسم الأنشطة المعتاد (عند الانطباق): ")+money(activityFee);breakdown.textContent=tr("Legal fees from BHD 500. "+(addAddress?"Initial address budget BHD 470 including conditional refundable BHD 100 deposit. ":"")+"No final total calculated: licence fees, shared approvals and other registration expenses require review.","أتعاب قانونية من 500 د.ب. "+(addAddress?"ميزانية العنوان الأولية 470 د.ب، تشمل تأميناً قابلاً للاسترداد 100 د.ب وفق الشروط. ":"")+"لا نحسب إجمالياً نهائياً قبل مراجعة رسوم التراخيص والموافقات المشتركة ومصروفات التسجيل الأخرى.");}
 else{budget.textContent="";breakdown.textContent=tr("Select an activity to see the estimate and request a tailored quote.","اختر نشاطاً للاطلاع على التقدير المتاح وطلب عرض أتعاب مخصص.");}
 quote.href=n?buildQuote(list):ar?"/ar-company-formation#request":"/company-formation#request";quote.setAttribute("aria-disabled",String(!n));quote.tabIndex=n?0:-1;clear.disabled=!n;
 items.forEach(e=>{e.checkbox.checked=selected.has(e.code);e.checkbox.disabled=selected.size>=limit&&!selected.has(e.code);e.quickQuote.href=buildQuote([e]);});
}
function render(){const term=normalize(search.value.trim());let n=0;items.forEach(e=>{const show=(!term||normalize(e.searchText).includes(term))&&(!sector.value||e.row.dataset.sector===sector.value);e.row.hidden=!show;if(show)n++});counter.textContent=ar?n+" من "+rows.length+" نشاطاً":n+" of "+rows.length+" activities";}
rows.forEach(row=>{const code=row.cells[0]?.textContent.trim(),cell=row.cells[1];if(!code||!cell)return;const name=cell.textContent.trim().replace(/\s+/g," "),english=cell.querySelector('[lang="en"]')?.textContent.trim()||name;
 const e={code,name:ar?(cell.firstChild?.nodeType===3?cell.firstChild.textContent.trim():english):english,searchText:code+" "+name,row};
 const actions=document.createElement("div");actions.className="activity-action-row";
 const label=document.createElement("label"),checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.setAttribute("aria-label",tr("Select ","اختر ")+code+" "+e.name);label.append(checkbox,document.createTextNode(tr("Select","اختر")));actions.append(label);e.checkbox=checkbox;
 checkbox.addEventListener("change",()=>{if(checkbox.checked&&selected.size<limit)selected.set(code,e);else selected.delete(code);refreshSelection()});
 const official=document.createElement("a");official.href="https://www.sijilat.bh/public-activity-search/activity-search-2.aspx?"+new URLSearchParams({keyword:english.split(/[–—(]/)[0].trim().split(/\s+/).slice(0,4).join(" ")}).toString();official.target="_blank";official.rel="noopener";official.textContent=tr("Search Sijilat ↗","بحث في سجلات ↗");official.title=tr("Use Advanced Search and ISIC code "+code+" if needed.","استخدم البحث المتقدم والرمز "+code+" عند الحاجة.");actions.append(official);
 if(verified.has(code)){const v=document.createElement("a");v.href="#activity-"+code;v.className="activity-verified-tag";v.textContent=tr("Verified details","تفاصيل موثقة");actions.append(v)}else{const v=document.createElement("span");v.textContent=tr("Approval fees: review required","رسوم الترخيص: تحتاج مراجعة");actions.append(v)}
 const quick=document.createElement("a");quick.href=buildQuote([e]);quick.textContent=tr("Request quote →","اطلب عرض أتعاب ←");actions.append(quick);e.quickQuote=quick;
 cell.append(actions);items.push(e);
});
clear?.addEventListener("click",()=>{selected.clear();refreshSelection()});address?.addEventListener("change",refreshSelection);
quote?.addEventListener("click",ev=>{if(!selected.size)ev.preventDefault()});
search.addEventListener("input",render);sector.addEventListener("change",render);refreshSelection();render();
})();