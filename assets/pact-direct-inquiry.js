(()=>{"use strict";
const api="https://pact-operation.farespactlawfirm.workers.dev/api/lead";
const roots=[...document.querySelectorAll(".pact-intake")];if(!roots.length)return;
const ar=document.documentElement.lang==="ar",tr=(e,a)=>ar?a:e;
const timeout=ms=>typeof AbortSignal.timeout==="function"?AbortSignal.timeout(ms):undefined;
const widgets=[];
roots.forEach((root,i)=>{
 const mail=root.querySelector("[data-email]"),wa=root.querySelector("[data-wa]"),actions=root.querySelector(".pact-intake-actions");if(!mail||!wa||!actions)return;
 const form=document.createElement("form");form.className="pact-direct-inquiry";
 form.innerHTML=ar?
 '<label for="pact-direct-email-'+i+'">بريدك الإلكتروني (للرد على طلبك)</label><input id="pact-direct-email-'+i+'" type="email" name="email" autocomplete="email" maxlength="254" placeholder="name@example.com" dir="ltr"><p class="pact-small" data-help>جارٍ التحقق من خدمة الإرسال المباشر. لا ترسل مستندات أو معلومات سرية في المرحلة الأولى.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>إرسال الطلب مباشرة إلى المكتب</button><p data-status role="status" aria-live="polite"></p>':
 '<label for="pact-direct-email-'+i+'">Your email address (for our reply)</label><input id="pact-direct-email-'+i+'" type="email" name="email" autocomplete="email" maxlength="254" placeholder="name@example.com"><p class="pact-small" data-help>Checking direct submission availability. Please do not send confidential documents or sensitive information at this stage.</p><div data-captcha hidden></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="pact-send-direct" type="submit" disabled>Send request directly to the firm</button><p data-status role="status" aria-live="polite"></p>';
 actions.before(form);
 const field=form.elements.email,button=form.querySelector("button"),status=form.querySelector("[data-status]"),help=form.querySelector("[data-help]");
 let lastWa=null;
 // Keep only the WhatsApp fallback; email is submitted to the server.
 mail.hidden=true;mail.style.display="none";
 const showEmailFallback=()=>{mail.hidden=false;mail.style.display="";mail.textContent=tr("Open email message","فتح رسالة بريد إلكتروني");};
 const requiredFields=()=>Array.from(root.querySelectorAll("[data-intake-required]"));
 const validateExtra=()=>requiredFields().every(el=>el.checkValidity()||el.reportValidity());
 const note=root.querySelector(".pact-intake-actions + .pact-small")||Array.from(root.querySelectorAll(".pact-small")).filter(p=>!form.contains(p)).at(-1);if(note)note.textContent=tr("WhatsApp is the quickest way to start a conversation. For email, use the form or write to contact@pactlawfirm.com.","واتساب هو أسرع وسيلة لبدء التواصل. وللتواصل بالبريد استخدم النموذج أو راسل contact@pactlawfirm.com.");
 const getDraft=()=>new URL(mail.href).searchParams.get("body")||"";
 const withEmail=msg=>field.value.trim()?msg+"\n"+tr("Reply email","البريد الإلكتروني للرد")+": "+field.value.trim():msg;
 wa.addEventListener("click",event=>{
   if(!validateExtra()||!field.checkValidity()){event.preventDefault();field.reportValidity();return}
   const url=new URL(wa.href), current=url.searchParams.get("text")||"";
   if(lastWa&&current===lastWa.text){url.searchParams.set("text",lastWa.original)}
   const original=url.searchParams.get("text")||"";const text=withEmail(original);
   url.searchParams.set("text",text);lastWa={text,original};wa.href=url.toString();
 });
 let directReady=false,token="",busy=false,done=false,widget;
 const setButton=()=>{button.disabled=!directReady||!token||busy||done};
 mail.addEventListener("click",event=>{if(!validateExtra()){event.preventDefault();return;}const url=new URL(mail.href);const draft=url.searchParams.get("body")||"";if(field.value.trim()&&!draft.includes(tr("Reply email","البريد الإلكتروني للرد")+":"))url.searchParams.set("body",withEmail(draft));mail.href=url.toString();});
 form.addEventListener("submit",async event=>{
   event.preventDefault();if(!directReady||busy||done||!token)return;
   field.required=true;if(!validateExtra()||!form.reportValidity()){field.required=false;return;}
   busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
   try{
     const r=await fetch(api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message:getDraft(),token,website:form.elements.website.value}),signal:timeout(15000)});
     const result=await r.json();if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
     done=true;status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;field.disabled=true;button.textContent=tr("Request submitted","تم إرسال الطلب");
   }catch{showEmailFallback();status.textContent=tr("We could not confirm delivery. Please try again, contact us on WhatsApp or open an email message.","لم يتم تأكيد تسليم الطلب. يرجى المحاولة مجدداً أو التواصل عبر واتساب أو فتح رسالة بريدية.")}
   finally{busy=false;token="";field.required=false;setButton();if(!done)window.turnstile?.reset(widget)}
 });
 const unavailable=()=>{directReady=false;token="";setButton();button.hidden=true;form.querySelector("[data-captcha]").hidden=true;showEmailFallback();help.textContent=tr("For the quickest response, contact our team on WhatsApp. You may also write directly to contact@pactlawfirm.com using the email option below.","للتواصل الأسرع، راسل فريقنا عبر واتساب. يمكنك أيضاً مراسلة contact@pactlawfirm.com مباشرة باستخدام خيار البريد أدناه.");};
 widgets.push({unavailable,activate(config){
   const captcha=form.querySelector("[data-captcha]");
   try{
    captcha.hidden=false;
    widget=window.turnstile.render(captcha,{sitekey:config.sitekey,action:"pact_inquiry",appearance:"always",callback:t=>{token=t;setButton()},"expired-callback":()=>{token="";setButton()},"error-callback":()=>{token="";setButton();showEmailFallback();status.textContent=tr("Please try the verification again, or contact us by WhatsApp or email.","يرجى إعادة التحقق أو التواصل عبر واتساب أو البريد.")}});
    directReady=true;captcha.hidden=false;button.hidden=false;help.textContent=tr("Enter your email and send your request directly. We will respond by email. Please do not submit confidential documents or sensitive details.","أدخل بريدك الإلكتروني وأرسل الطلب مباشرة. سنرد عليك بالبريد. لا ترسل مستندات أو تفاصيل سرية.");
    setButton();
    setTimeout(()=>{if(!token&&!done&&!busy){showEmailFallback();status.textContent=tr("Complete the security check to submit directly. You can also use WhatsApp or email.","أكمل التحقق الأمني للإرسال المباشر، أو تواصل عبر واتساب أو البريد.");}},12000);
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