(()=>{"use strict";
function validCount(value){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=99?n:null}
function estimate(activities,partners,address){
 const n=validCount(activities),p=validCount(partners);if(!n||!p)return null;
 const legal=500+100*Math.max(0,p-2),activity=100+100*Math.max(0,n-3),registration=50,municipal=10,notary=120,finalApproval=40,chamber=16,other=registration+municipal+notary+finalApproval+chamber,fees=other+activity,premises=address==="needed"?470:0;
 return {legal,activity,registration,municipal,notary,finalApproval,chamber,fees,premises,deposit:premises?100:0,total:legal+fees+premises};
}
const ar=document.documentElement.lang==="ar",tr=(en,a)=>ar?a:en;
const money=n=>ar?n.toLocaleString("en-US")+" د.ب":"BHD "+n.toLocaleString("en-US");
function describe(e,address){
 const lines=[tr("Estimated starting legal fees","الأتعاب القانونية الأولية المقدرة")+": "+money(e.legal),
 tr("CR without licence","السجل التجاري دون ترخيص")+": "+money(e.registration),
 tr("Municipality site approval (example)","موافقة البلدية (مثال)")+": "+money(e.municipal),
 tr("MOIC activity charge (where applicable)","رسم الأنشطة (عند الانطباق)")+": "+money(e.activity),
 tr("Notarisation (estimate)","التوثيق (تقديري)")+": "+money(e.notary),
 tr("Final approval (estimate)","الموافقة النهائية (تقديري)")+": "+money(e.finalApproval),
 tr("Chamber membership (example)","عضوية غرفة التجارة (مثال)")+": "+money(e.chamber)];
 if(e.premises)lines.push(tr("Optional initial address budget","ميزانية العنوان التجاري الأولية")+": "+money(e.premises)+" ("+tr("includes BHD 100 refundable deposit, subject to terms","منها تأمين 100 د.ب قابل للاسترداد وفق الشروط")+")");
 if(!address)lines.push(tr("No address arrangement selected; address costs excluded.","لم يُحدد خيار العنوان؛ تكاليف العنوان غير مشمولة."));
 return lines;
}
function render(panel,e,address,detail){
 const total=panel.querySelector("[data-budget]"),list=panel.querySelector("[data-breakdown]");if(!total||!list)return;
 if(!e){total.textContent="";list.replaceChildren();const p=document.createElement("p");p.textContent=tr("Enter valid activity and shareholder counts to see an example budget.","أدخل عدداً صحيحاً للأنشطة والشركاء لعرض الميزانية التقديرية.");list.append(p);return}
 total.textContent=tr("Illustrative starting budget: ","الميزانية الأولية التقديرية: ")+money(e.total);
 list.replaceChildren();const ul=document.createElement("ul");for(const line of describe(e,address)){const li=document.createElement("li");li.textContent=line;ul.append(li)}
 list.append(ul);const note=document.createElement("p");note.textContent=tr("This is a planning estimate, not a final quotation or official tariff. The starting legal fee includes three consultations during the first year. Actual fee, licence requirements, activity exemptions and shared approvals are reviewed before quoting. Additional approvals, capital, visas, independent rent and ongoing expenses are excluded.","هذا تقدير للتخطيط وليس عرضاً نهائياً أو تعرفة حكومية. تشمل الأتعاب الأولية ثلاث استشارات خلال السنة الأولى. نراجع الأتعاب الفعلية والتراخيص والإعفاءات والموافقات المشتركة قبل إصدار العرض. لا يشمل الموافقات الإضافية ورأس المال والتأشيرات والإيجار المستقل والمصروفات المستمرة.");list.append(note);
 if(detail){const p=document.createElement("p");p.textContent=detail;list.append(p)}
}
window.PACTEstimate={estimate,validCount,render};
document.querySelectorAll(".pact-intake").forEach(root=>{
 const p=root.querySelector("[data-partner-count]"),n=root.querySelector("[data-activity-count]"),box=root.querySelector("[data-formation-budget]");if(!p||!n||!box)return;
 const service=root.querySelector("[data-service]"),choices=[...root.querySelectorAll("[data-address-choice]")];
 const incoming=new URLSearchParams(location.search),passed=incoming.get("partner_count");if(validCount(passed))p.value=passed;
 const refresh=()=>{box.hidden=service?.value!=="formation";const address=choices.find(x=>x.checked)?.value||"";render(box,estimate(n.value,p.value,address),address,tr("Activity-specific approval details must be checked in Sijilat before the written quote.","يجب التحقق من تفاصيل الموافقات الخاصة بالنشاط في سجلات قبل العرض المكتوب."));};
 [p,n,service,...choices].filter(Boolean).forEach(x=>{x.addEventListener("input",refresh);x.addEventListener("change",refresh)});refresh();
});
})();
