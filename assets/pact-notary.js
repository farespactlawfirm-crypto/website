(()=>{"use strict";const root=document.querySelector('.pact-intake[data-default="notary"]');if(!root)return;
const ar=document.documentElement.lang==="ar",tr=(e,a)=>ar?a:e;
const type=root.querySelector("#notary-type"),format=root.querySelector("#notary-format"),ekey=root.querySelector("#notary-ekey"),note=root.querySelector("#notary-mode-note"),remote=format.querySelector('option[value="remote"]');
const group=id=>root.querySelector("#notary-"+id+"-group"),corporate=new Set(["company_formation","company_amendment"]),poa=new Set(["special_poa","lawyer_poa","general_poa"]),remotePoa=new Set(["special_poa","lawyer_poa"]);
function show(el,on){if(!on&&!el.disabled)for(const x of el.querySelectorAll("input,select")){if(x.type==="checkbox")x.checked=false;else x.value="";}el.hidden=!on;el.disabled=!on;}
function update(){const kind=type.value,corp=corporate.has(kind),canRemote=corp||remotePoa.has(kind),chosen=!!kind;
 remote.hidden=!canRemote;remote.disabled=!canRemote;
 if(format.value==="remote"&&!canRemote)format.value="";
 format.disabled=!chosen;
 show(group("sijilat"),corp);show(group("personal"),chosen&&!corp);show(group("poa"),poa.has(kind));
 show(group("ekey"),corp&&format.value==="remote");
 ekey.setCustomValidity(corp&&format.value==="remote"&&ekey.value==="no"?tr("For video signing, all signatories need eKey 2.0. Choose in person instead.","للتوقيع المرئي يجب توفر eKey 2.0 لدى جميع الموقّعين. اختر حضورياً."):"");
 note.textContent=!chosen?"":corp?tr("In person, or video if all required signatories have eKey 2.0 and the notary confirms eligibility.","حضوري، أو مرئي عند توفر eKey 2.0 لدى جميع الموقّعين المطلوبين وتأكيد الموثق."):canRemote?tr("In person or video, subject to the notary’s eligibility check.","حضوري أو مرئي، وفق تحقق الموثق من الأهلية."):tr("This request is arranged in person.","تُنسّق هذه المعاملة حضورياً.");
 root.pactUpdateInquiry?.();
}
[type,format,ekey].forEach(el=>el.addEventListener("change",update));update();
const preference=root.querySelector("#pact-time"),schedule=group("schedule"),date=root.querySelector("#notary-date"),clock=root.querySelector("#notary-clock");
if(preference&&schedule&&date&&clock){
 const tz=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bahrain",year:"numeric",month:"2-digit",day:"2-digit"});
 function updateSchedule(){
  const scheduled=preference.value==="scheduled";
  show(schedule,scheduled);
  const parts=Object.fromEntries(tz.formatToParts(new Date()).map(p=>[p.type,p.value]));
  date.min=parts.year+"-"+parts.month+"-"+parts.day;
  const requested=Date.parse(date.value+"T"+clock.value+":00+03:00");
  clock.setCustomValidity(scheduled&&date.value&&clock.value&&Number.isFinite(requested)&&requested<=Date.now()?tr("Choose a future appointment in Bahrain time.","اختر موعداً مستقبلياً بتوقيت البحرين."):"");
  root.pactUpdateInquiry?.();
 }
 [preference,date,clock].forEach(el=>{el.addEventListener("input",updateSchedule);el.addEventListener("change",updateSchedule);});
 root.addEventListener("submit",updateSchedule,true);
 updateSchedule();
}
})();