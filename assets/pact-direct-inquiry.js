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
 const note=Array.from(root.querySelectorAll(".pact-small")).find(p=>!form.contains(p));if(note)note.textContent=tr("You can also send your request via WhatsApp.","يمكنك أيضاً إرسال طلبك عبر واتساب.");
 const getDraft=()=>new URL(mail.href).searchParams.get("body")||"";
 const withEmail=msg=>field.value.trim()?msg+"\n"+tr("Reply email","البريد الإلكتروني للرد")+": "+field.value.trim():msg;
 wa.addEventListener("click",event=>{
   if(!field.checkValidity()){event.preventDefault();field.reportValidity();return}
   const url=new URL(wa.href), current=url.searchParams.get("text")||"";
   if(lastWa&&current===lastWa.text){url.searchParams.set("text",lastWa.original)}
   const original=url.searchParams.get("text")||"";const text=withEmail(original);
   url.searchParams.set("text",text);lastWa={text,original};wa.href=url.toString();
 });
 let directReady=false,token="",busy=false,done=false,widget;
 const setButton=()=>{button.disabled=!directReady||!token||busy||done};
 form.addEventListener("submit",async event=>{
   event.preventDefault();if(!directReady||busy||done||!token)return;
   field.required=true;if(!form.reportValidity()){field.required=false;return;}
   busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
   try{
     const r=await fetch(api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message:getDraft(),token,website:form.elements.website.value}),signal:timeout(15000)});
     const result=await r.json();if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
     done=true;status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;field.disabled=true;button.textContent=tr("Request submitted","تم إرسال الطلب");
   }catch{status.textContent=tr("Delivery could not be confirmed. Please try again or use WhatsApp.","تعذر تأكيد وصول الطلب. حاول مرة أخرى أو استخدم واتساب.")}
   finally{busy=false;token="";field.required=false;setButton();if(!done)window.turnstile?.reset(widget)}
 });
 const unavailable=()=>{directReady=false;token="";setButton();help.textContent=tr("Direct email submission is temporarily unavailable. You can send your request via WhatsApp.","الإرسال المباشر غير متاح مؤقتاً. يمكنك إرسال طلبك عبر واتساب.");};
 widgets.push({unavailable,activate(config){
   const captcha=form.querySelector("[data-captcha]");
   try{
    widget=window.turnstile.render(captcha,{sitekey:config.sitekey,action:"pact_inquiry",appearance:"interaction-only",callback:t=>{token=t;setButton()},"expired-callback":()=>{token="";setButton()},"error-callback":()=>{token="";setButton();status.textContent=tr("Verification failed. You may use WhatsApp instead.","تعذر التحقق. يمكنك المتابعة عبر واتساب.")}});
    directReady=true;captcha.hidden=false;button.hidden=false;help.textContent=tr("Enter your email and send your request directly. We will respond by email. Please do not submit confidential documents or sensitive details.","أدخل بريدك الإلكتروني وأرسل الطلب مباشرة. سنرد عليك بالبريد. لا ترسل مستندات أو تفاصيل سرية.");
    setButton();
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