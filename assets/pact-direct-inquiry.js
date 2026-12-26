(()=>{"use strict";
const api="https://pact-operation.farespactlawfirm.workers.dev/api/lead";
const roots=[...document.querySelectorAll(".pact-intake")];if(!roots.length)return;
const ar=document.documentElement.lang==="ar",tr=(e,a)=>ar?a:e;
const timeout=ms=>typeof AbortSignal.timeout==="function"?AbortSignal.timeout(ms):undefined;
const widgets=[];
roots.forEach((root,i)=>{
 const mail=root.querySelector("[data-email]"),actions=root.querySelector(".pact-intake-actions");if(!mail||!actions)return;
 const form=document.createElement("form");form.className="pact-direct-inquiry";
 form.innerHTML=ar?
 '<label for="pact-direct-email-'+i+'">بريدك الإلكتروني (للرد على طلبك)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com" dir="ltr"><p class="pact-small" data-help>جارٍ التحقق من خدمة الإرسال المباشر. لا ترسل مستندات أو معلومات سرية في المرحلة الأولى.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>إرسال الطلب مباشرة إلى المكتب</button><p data-status role="status" aria-live="polite"></p>':
 '<label for="pact-direct-email-'+i+'">Your email address (for our reply)</label><input id="pact-direct-email-'+i+'" type="email" name="email" required autocomplete="email" maxlength="254" placeholder="name@example.com"><p class="pact-small" data-help>Checking direct submission availability. Please do not send confidential documents or sensitive information at this stage.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>Send request directly to the firm</button><p data-status role="status" aria-live="polite"></p>';
 actions.before(form);
 const field=form.elements.email,button=form.querySelector("button"),status=form.querySelector("[data-status]"),help=form.querySelector("[data-help]");
 const showEmailFallback=()=>{mail.hidden=false;mail.style.display="";mail.textContent="contact@pactlawfirm.com";};
 mail.href="mailto:contact@pactlawfirm.com";showEmailFallback();
 const requiredFields=()=>Array.from(root.querySelectorAll("[data-intake-required]")).filter(el=>!el.disabled&&!el.closest("fieldset[disabled]"));
 const validateExtra=()=>requiredFields().every(el=>el.checkValidity()||el.reportValidity());
 const note=root.querySelector(".pact-intake-actions + .pact-small")||Array.from(root.querySelectorAll(".pact-small")).filter(p=>!form.contains(p)).at(-1);if(note)note.textContent=tr("The firm replies by email. You may also write directly to the address above.","يرد المكتب عليك بالبريد الإلكتروني. ويمكنك أيضاً مراسلتنا عبر العنوان أعلاه.");
 const getDraft=()=>{root.pactUpdateInquiry?.();return root.pactInquiryMessage||"";};
 let directReady=false,token="",busy=false,done=false,widget;
 const setButton=()=>{button.disabled=!directReady||!token||busy||done};
 form.addEventListener("submit",async event=>{
   event.preventDefault();if(!directReady||busy||done||!token)return;
   if(!validateExtra()||!form.reportValidity())return;
   busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
   try{
     const draft=getDraft();if(!draft.trim())throw Error("empty request");
     const r=await fetch(api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message:draft,token,website:form.elements.website.value}),signal:timeout(15000)});
     const result=await r.json();if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
     done=true;status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;field.disabled=true;button.textContent=tr("Request submitted","تم إرسال الطلب");
   }catch{showEmailFallback();status.textContent=tr("We could not confirm delivery. Please try again or email contact@pactlawfirm.com.","لم يتم تأكيد تسليم الطلب. يرجى المحاولة مجدداً أو مراسلتنا على contact@pactlawfirm.com.")}
   finally{busy=false;token="";setButton();if(!done)window.turnstile?.reset(widget)}
 });
 const unavailable=()=>{directReady=false;token="";setButton();button.hidden=true;form.querySelector("[data-captcha]").hidden=true;showEmailFallback();help.textContent=tr("Please write directly to contact@pactlawfirm.com for your request.","يرجى مراسلتنا مباشرة على contact@pactlawfirm.com لإرسال طلبك.");};
 widgets.push({unavailable,activate(config){
   const captcha=form.querySelector("[data-captcha]");
   try{
    captcha.hidden=false;
    widget=window.turnstile.render(captcha,{sitekey:config.sitekey,action:"pact_inquiry",appearance:"always",callback:t=>{token=t;setButton()},"expired-callback":()=>{token="";setButton()},"error-callback":()=>{token="";setButton();showEmailFallback();status.textContent=tr("Please try verification again or write to our email address.","يرجى إعادة التحقق أو مراسلتنا بالبريد.")}});
    directReady=true;captcha.hidden=false;button.hidden=false;help.textContent=tr("Enter your email and send your request directly. We will respond by email. Please do not submit confidential documents or sensitive details.","أدخل بريدك الإلكتروني وأرسل الطلب مباشرة. سنرد عليك بالبريد. لا ترسل مستندات أو تفاصيل سرية.");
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