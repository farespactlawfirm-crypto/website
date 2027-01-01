(()=>{"use strict";
const api="https://pact-operation.farespactlawfirm.workers.dev/api/lead";
const notaryApi="https://pact-notary-test.farespactlawfirm.workers.dev/notary/submit";
const roots=[...document.querySelectorAll(".pact-intake")];if(!roots.length)return;
const ar=document.documentElement.lang==="ar",tr=(e,a)=>ar?a:e;
const timeout=ms=>typeof AbortSignal.timeout==="function"?AbortSignal.timeout(ms):undefined;
const widgets=[];let notaryReady=false;
roots.forEach((root,i)=>{
 const mail=root.querySelector("[data-email]"),actions=root.querySelector(".pact-intake-actions");if(!mail||!actions)return;
 const notary=root.dataset.default==="notary";
 const form=document.createElement("form");form.className="pact-direct-inquiry";
 form.innerHTML=ar?
 '<label for="pact-direct-email-'+i+'">بريدك الإلكتروني (للرد على طلبك)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com" dir="ltr"><p class="pact-small" data-help>جارٍ التحقق من خدمة الإرسال المباشر. لا ترسل مستندات أو معلومات سرية في المرحلة الأولى.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>إرسال الطلب مباشرة إلى المكتب</button><p data-status role="status" aria-live="polite"></p>':
 '<label for="pact-direct-email-'+i+'">Your email address (for our reply)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com"><p class="pact-small" data-help>Checking direct submission availability. Please do not send confidential documents or sensitive information at this stage.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>Send request directly to the firm</button><p data-status role="status" aria-live="polite"></p>';
 actions.before(form);
 if(notary){
   const language=document.createElement("label");language.innerHTML=tr('Document language <select name="notary_language" required><option value="">Choose</option><option value="ar">Arabic</option><option value="en">English</option></select>','لغة التوثيق <select name="notary_language" required><option value="">اختر</option><option value="ar">العربية</option><option value="en">الإنجليزية</option></select>');language.querySelector('select').value='ar';form.prepend(language);
   const consent=document.createElement("label");consent.className="pact-small";consent.innerHTML=tr('<input type="checkbox" name="notary_consent"> I agree that PACT may share my name, phone and email only with the eligible independent licensed notary who first accepts my request. The initial invitation contains no contact details.','<input type="checkbox" name="notary_consent"> أوافق على مشاركة اسمي ورقم هاتفي وبريدي الإلكتروني فقط مع الموثّق المستقل المرخّص والمختص الذي يقبل الطلب أولاً. لا تتضمن الدعوة الأولية بيانات التواصل.');consent.querySelector("input").style.cssText="width:auto;display:inline-block;vertical-align:middle;margin-inline-end:.5rem";form.insertBefore(consent,form.querySelector("[data-captcha]"));
   const manual=document.createElement("p");manual.className="pact-small";manual.textContent=tr("If you do not agree, the office will review your request without automatic sharing.","في حال عدم الموافقة، يراجع المكتب الطلب دون مشاركة تلقائية.");consent.after(manual);
   for(const el of root.querySelectorAll("[data-private-intake-field]")){el.value="";const label=root.querySelector('label[for="'+el.id+'"]');if(label)label.remove();el.remove();}
 }
 if(notary && root.querySelector(".notary-extra")){
   const extra=root.querySelector(".notary-extra");
   const input=form.elements.email;
   input.style.cssText='display:block;width:100%;max-width:100%;box-sizing:border-box;min-height:48px;padding:12px;border:1px solid #b8c6ce;border-radius:10px;background:#fff;color:inherit;font:inherit;direction:ltr;text-align:left';
   form.id="pact-notary-submit-"+i;
   input.setAttribute("form",form.id);
   extra.before(form.querySelector('label[for="'+input.id+'"]'),input);
 }
 const field=form.elements.namedItem("email"),button=form.querySelector("button"),status=form.querySelector("[data-status]"),help=form.querySelector("[data-help]");
 const showEmailFallback=()=>{mail.hidden=false;mail.style.display="";mail.textContent="contact@pactlawfirm.com";};
 mail.href="mailto:contact@pactlawfirm.com";if(notary){mail.hidden=true;mail.style.display="none";button.textContent=tr("Send notarization request","إرسال طلب توثيق");}else showEmailFallback();
 const requiredFields=()=>Array.from(root.querySelectorAll("[data-intake-required]")).filter(el=>!el.disabled&&!el.closest("fieldset[disabled]"));
 const validateExtra=()=>requiredFields().every(el=>el.checkValidity()||el.reportValidity());
 const note=root.querySelector(".pact-notary-notice")||root.querySelector(".pact-intake-actions + .pact-small")||Array.from(root.querySelectorAll(".pact-small")).filter(p=>!form.contains(p)).at(-1);if(note&&!notary)note.textContent=tr("The firm replies by email. You may also write directly to the address above.","يرد المكتب عليك بالبريد الإلكتروني. ويمكنك أيضاً مراسلتنا عبر العنوان أعلاه.");
 const getDraft=()=>{root.pactUpdateInquiry?.();return root.pactInquiryMessage||"";};
 let directReady=false,token="",busy=false,done=false,widget;
 const setButton=()=>{button.disabled=!directReady||!token||busy||done};
 form.addEventListener("submit",async event=>{
   event.preventDefault();if(!directReady||busy||done||!token)return;
   if(!validateExtra()||!form.reportValidity())return;
   if(notary&&root.querySelector("#pact-time").value==="scheduled"&&(!root.querySelector("#notary-date").value||!root.querySelector("#notary-clock").value)){status.textContent=tr("Please enter the requested date and time.","يرجى تحديد التاريخ والوقت المطلوبين.");return;}
   busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
   try{
     let draft=getDraft();if(!draft.trim())throw Error("empty request");
     const privateFields=[...root.querySelectorAll("[data-private-intake-field]")].filter(el=>!el.disabled&&!el.closest("fieldset[disabled]"));
     if(notary)for(const el of privateFields){const value=el.value.trim();if(value)draft+="\n"+el.dataset.privateIntakeField+": "+value;}
     const n=notary?{kind:root.querySelector("#notary-type").value,mode:root.querySelector("#notary-format").value,appointment:root.querySelector("#pact-time").value==="scheduled"?root.querySelector("#notary-date").value+"T"+root.querySelector("#notary-clock").value:"ASAP",name:root.querySelector("#notary-name").value.trim(),phone:root.querySelector("#notary-phone").value.trim(),language:form.elements.notary_language.value,consent:form.elements.notary_consent.checked?"notary-contact-v1":false,ekey:root.querySelector("#notary-ekey")?.value==="yes"}:undefined;
     if(n)draft+="\n"+tr("Requested notarization language: ","لغة التوثيق المطلوبة: ")+n.language+"\n"+tr("Consent to share contact details with first eligible accepting notary: ","الموافقة على مشاركة بيانات التواصل مع أول موثق مختص يقبل الطلب: ")+(n.consent?tr("Yes","نعم"):tr("No","لا"));
     const r=await fetch(notary&&notaryReady?notaryApi:api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message:draft,token,notary:n,website:form.elements.website.value}),signal:timeout(notary?45000:15000)});
     const result=await r.json();if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
     done=true;for(const el of root.querySelectorAll("[data-private-intake-field]")){el.value="";el.disabled=true;}status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;if(notary&&result.notary==="invited")status.textContent+=tr(". Your request was sent to eligible notaries. Contact details are shared only after acceptance.",". أُرسل الطلب للموثّقين المختصين؛ تُشارك بيانات التواصل بعد القبول فقط.");
     else if(notary)status.textContent+=tr(". The office will review availability and eligibility.",". سيراجع المكتب الاختصاص والتوافر.");
     field.disabled=true;button.textContent=notary?tr("Notarization request submitted","تم إرسال طلب التوثيق"):tr("Request submitted","تم إرسال الطلب");
   }catch{showEmailFallback();status.textContent=tr("We could not confirm delivery. Please try again or email contact@pactlawfirm.com.","لم يتم تأكيد تسليم الطلب. يرجى المحاولة مجدداً أو مراسلتنا على contact@pactlawfirm.com.")}
   finally{busy=false;token="";setButton();if(!done)window.turnstile?.reset(widget)}
 });
 const unavailable=()=>{directReady=false;token="";setButton();button.hidden=true;form.querySelector("[data-captcha]").hidden=true;showEmailFallback();help.textContent=notary?tr("For initial coordination, write to contact@pactlawfirm.com without ID numbers or attachments.","للتنسيق الأولي يرجى مراسلة contact@pactlawfirm.com دون أرقام شخصية أو مرفقات."):tr("Please write directly to contact@pactlawfirm.com for your request.","يرجى مراسلتنا مباشرة على contact@pactlawfirm.com لإرسال طلبك.");};
 widgets.push({unavailable,activate(config){
   const captcha=form.querySelector("[data-captcha]");
   try{
    captcha.hidden=false;
    widget=window.turnstile.render(captcha,{sitekey:config.sitekey,action:"pact_inquiry",appearance:"always",callback:t=>{token=t;setButton()},"expired-callback":()=>{token="";setButton()},"error-callback":()=>{token="";setButton();showEmailFallback();status.textContent=tr("Please try verification again or write to our email address.","يرجى إعادة التحقق أو مراسلتنا بالبريد.")}});
    directReady=true;captcha.hidden=false;button.hidden=false;help.textContent=notary?tr("Extra details are optional. Please do not send ID images.","البيانات الإضافية اختيارية. يرجى عدم إرسال صور الهويات."):tr("Enter your email and send your request directly. We will respond by email. Please do not submit confidential documents or sensitive details.","أدخل بريدك الإلكتروني وأرسل الطلب مباشرة. سنرد عليك بالبريد. لا ترسل مستندات أو تفاصيل سرية.");
    setButton();
    setTimeout(()=>{if(!token&&!done&&!busy){showEmailFallback();status.textContent=tr("Complete the security check to submit directly, or write to our email address.","أكمل التحقق الأمني للإرسال المباشر، أو راسلنا بالبريد.");}},12000);
   }catch{captcha.hidden=true;unavailable()}
 }});
});
async function activateIfReady(){
 let config;try{const r=await fetch(api+"/ready",{cache:"no-store",credentials:"omit",signal:timeout(5000)});if(!r.ok)throw Error("unavailable");config=await r.json()}catch{widgets.forEach(w=>w.unavailable());return}
 if(!config.ready||typeof config.sitekey!=="string"){widgets.forEach(w=>w.unavailable());return;}
 try{const readiness=await fetch(notaryApi.replace("/submit","/ready"),{cache:"no-store",credentials:"omit",signal:timeout(5000)});notaryReady=readiness.ok&&(await readiness.json()).ready===true;}catch{notaryReady=false;}
 try{
   if(!window.turnstile)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;s.onload=resolve;s.onerror=reject;document.head.append(s)});
   if(window.turnstile)widgets.forEach(w=>w.activate(config));else widgets.forEach(w=>w.unavailable());
 }catch{widgets.forEach(w=>w.unavailable())}
}
activateIfReady();
})();
