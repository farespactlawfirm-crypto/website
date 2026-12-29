(async()=>{"use strict";
const api="https://pact-operation.farespactlawfirm.workers.dev/api/lead";
const roots=[...document.querySelectorAll(".pact-intake")];if(!roots.length)return;
const privateTestKey=new URLSearchParams(location.hash.slice(1)).get("pact-test")||"";const validPrivateTest=/^[a-f0-9]{48}$/.test(privateTestKey)&&Date.now()<=1798654274613&&await crypto.subtle.digest("SHA-256",new TextEncoder().encode(privateTestKey)).then(b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("")==="6969c22d872123e3ed458dc24315ec363c7be3a3fa951b39673a834835901b68").catch(()=>false);
const ar=document.documentElement.lang==="ar",tr=(e,a)=>ar?a:e;
const timeout=ms=>typeof AbortSignal.timeout==="function"?AbortSignal.timeout(ms):undefined;
const widgets=[];
roots.forEach((root,i)=>{
 const mail=root.querySelector("[data-email]"),actions=root.querySelector(".pact-intake-actions");if(!mail||!actions)return;
 const notary=root.dataset.default==="notary";
 const testKey=privateTestKey;const ownerTest=notary&&validPrivateTest;
 const form=document.createElement("form");form.className="pact-direct-inquiry";
 form.innerHTML=ar?
 '<label for="pact-direct-email-'+i+'">بريدك الإلكتروني (للرد على طلبك)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com" dir="ltr"><p class="pact-small" data-help>جارٍ التحقق من خدمة الإرسال المباشر. لا ترسل مستندات أو معلومات سرية في المرحلة الأولى.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>إرسال الطلب مباشرة إلى المكتب</button><p data-status role="status" aria-live="polite"></p>':
 '<label for="pact-direct-email-'+i+'">Your email address (for our reply)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com"><p class="pact-small" data-help>Checking direct submission availability. Please do not send confidential documents or sensitive information at this stage.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>Send request directly to the firm</button><p data-status role="status" aria-live="polite"></p>';
 actions.before(form);
 if(notary && root.querySelector(".notary-extra")){
   const extra=root.querySelector(".notary-extra");
   const input=form.elements.email;
   form.id="pact-notary-submit-"+i;
   input.setAttribute("form",form.id);
   extra.before(form.querySelector("label"),input);
 }
 const field=form.elements.namedItem("email"),button=form.querySelector("button"),status=form.querySelector("[data-status]"),help=form.querySelector("[data-help]");
 if(ownerTest){const extra=root.querySelector(".notary-extra");if(extra){extra.style.display="none";for(const el of extra.querySelectorAll("input,select,textarea")){if(el.matches("[data-time]")){el.value="asap";continue;}el.disabled=true;}}const alert=document.createElement("p");alert.className="pact-small";alert.textContent=tr("Private owner test: enter your own or fictional contact details. Submitting consents to delivery of these details only to the owner after acceptance.","اختبار داخلي خاص: أدخل بياناتك أنت أو بيانات وهمية فقط. بإرسال الطلب توافق على إرسال هذه البيانات إلى بريد فارس بعد القبول فقط.");form.before(alert);}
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
   busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
   try{
     let draft=getDraft();if(!draft.trim())throw Error("empty request");
     const privateFields=[...root.querySelectorAll("[data-private-intake-field]")].filter(el=>!el.disabled&&!el.closest("fieldset[disabled]"));
     if(notary)for(const el of privateFields){const value=el.value.trim();if(value)draft+="\n"+el.dataset.privateIntakeField+": "+value;}
     const r=await fetch(api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message:draft,token,...(notary?{notaryKind:root.querySelector("#notary-type").value,notaryTime:root.querySelector("#pact-time").value==="scheduled"?root.querySelector("#notary-date").value+"T"+root.querySelector("#notary-clock").value:"ASAP"}:{}),website:form.elements.website.value}),signal:timeout(15000)});
     const result=await r.json();if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
     done=true;for(const el of root.querySelectorAll("[data-private-intake-field]")){el.value="";el.disabled=true;}status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;field.disabled=true;button.textContent=notary?tr("Notarization request submitted","تم إرسال طلب التوثيق"):tr("Request submitted","تم إرسال الطلب");
     if(ownerTest){try{const r2=await fetch("https://pact-notary-test.farespactlawfirm.workers.dev/notary/site-start",{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:testKey,ref:result.reference,kind:root.querySelector("#notary-type").value,mode:root.querySelector("#notary-format").value,appointment:"ASAP",contact:{name:root.querySelector("#notary-name").value.trim(),phone:root.querySelector("#notary-phone").value.trim(),email:field.value.trim()}}),signal:timeout(18000)});const p=await r2.json();if(!r2.ok||!p.ok)throw Error("invitation unconfirmed");status.textContent+=tr(". Test invitation sent to the owner's email.",". أُرسلت دعوة الاختبار إلى بريد فارس.");}catch{status.textContent+=tr(". Office delivery succeeded, but the test invitation is unconfirmed. Do not resubmit.",". وصل الطلب للمكتب لكن إرسال الدعوة التجريبية غير مؤكد. لا تعِد الطلب.");}}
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
 try{
   if(!window.turnstile)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;s.onload=resolve;s.onerror=reject;document.head.append(s)});
   if(window.turnstile)widgets.forEach(w=>w.activate(config));else widgets.forEach(w=>w.unavailable());
 }catch{widgets.forEach(w=>w.unavailable())}
}
activateIfReady();
})();