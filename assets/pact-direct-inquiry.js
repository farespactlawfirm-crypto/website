/* Direct inquiry submission. Only replaces mailto after the configured worker is ready. */
(()=>{"use strict";
const api="https://pact-operation.farespactlawfirm.workers.dev/api/lead";
const roots=[...document.querySelectorAll(".pact-intake")];if(!roots.length)return;
const ar=document.documentElement.lang==="ar";
const tr=(en,a)=>ar?a:en;
const loadCaptcha=()=>new Promise((resolve,reject)=>{
 if(window.turnstile){resolve();return}
 const script=document.createElement("script");
 script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
 script.async=true;script.onload=resolve;script.onerror=reject;document.head.append(script)
});
async function init(){
 let config;try{const r=await fetch(api+"/ready",{cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(5000)});if(!r.ok)return;config=await r.json()}catch{return}
 if(!config.ready||typeof config.sitekey!=="string")return;
 try{await loadCaptcha()}catch{return}
 roots.forEach((root,i)=>{
 const mail=root.querySelector("[data-email]"),actions=root.querySelector(".pact-intake-actions");
 if(!mail||!actions||!window.turnstile)return;
 const form=document.createElement("form");form.className="pact-direct-inquiry";
 form.innerHTML=ar?
 '<label for="pact-direct-email-'+i+'">بريدك الإلكتروني *</label><input id="pact-direct-email-'+i+'" type="email" name="email" autocomplete="email" required maxlength="254" placeholder="name@example.com" dir="ltr"><p class="pact-small">سنستخدم بريدك للرد على طلبك فقط. لا ترسل مستندات أو بيانات سرية الآن.</p><div data-captcha></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button type="submit" disabled>أرسل طلبك إلى المكتب</button><p data-status role="status" aria-live="polite"></p>':
 '<label for="pact-direct-email-'+i+'">Your email address *</label><input id="pact-direct-email-'+i+'" type="email" name="email" autocomplete="email" required maxlength="254" placeholder="name@example.com"><p class="pact-small">We will use your email to respond to this inquiry. Please do not submit confidential documents or sensitive information at this stage.</p><div data-captcha></div><div class="pact-honeypot" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button type="submit" disabled>Send your request</button><p data-status role="status" aria-live="polite"></p>';
 const button=form.querySelector("button"),status=form.querySelector("[data-status]"),field=form.elements.email;
 actions.before(form);let token="",busy=false,widget,done=false;
 function setButton(){button.disabled=!token||busy||done}
 try{widget=window.turnstile.render(form.querySelector("[data-captcha]"),{sitekey:config.sitekey,action:"pact_inquiry",appearance:"interaction-only",callback:t=>{token=t;setButton()},"expired-callback":()=>{token="";setButton()},"error-callback":()=>{token="";setButton();status.textContent=tr("Verification failed. You may use WhatsApp instead.","تعذر التحقق. يمكنك المتابعة عبر واتساب.")}})}catch{form.remove();return}
 mail.hidden=true;mail.style.display="none";const note=Array.from(root.querySelectorAll(".pact-small")).find(p=>!form.contains(p));if(note)note.textContent=tr("WhatsApp is also available. It opens a message for you to review and send.","يمكنك أيضاً المتابعة عبر واتساب حيث تفتح رسالة جاهزة لمراجعتها وإرسالها.");
 form.addEventListener("submit",async event=>{
 event.preventDefault();if(busy||done||!form.reportValidity()||!token)return;
 busy=true;setButton();status.textContent=tr("Sending your request…","جارٍ إرسال طلبك…");
 try{
 const draft=new URL(mail.href);const message=draft.searchParams.get("body")||"";
 const r=await fetch(api,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:field.value.trim(),message,token,website:form.elements.website.value}),signal:AbortSignal.timeout(15000)});
 const result=await r.json();
 if(!r.ok||!result.ok||typeof result.reference!=="string")throw Error("submission failed");
 done=true;status.textContent=tr("Your request was accepted for delivery. Reference: ","تم قبول طلبك للإرسال إلى المكتب. الرقم المرجعي: ")+result.reference;field.disabled=true;button.textContent=tr("Request submitted","تم إرسال الطلب");
 }catch{status.textContent=tr("We could not confirm delivery. Please try again or use WhatsApp.","تعذر تأكيد الإرسال. حاول مرة أخرى أو استخدم واتساب.")}
 finally{busy=false;token="";setButton();if(!done)window.turnstile.reset(widget)}
 });
 });
}
init();
})();