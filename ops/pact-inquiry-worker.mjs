// PACT contact-only notification worker. No client email is sent automatically.
const OFFICE = "contact@pactlawfirm.com";
const ORIGINS = new Set(["https://pactlawfirm.com","https://www.pactlawfirm.com"]);
const VALID_HOSTS = new Set(["pactlawfirm.com","www.pactlawfirm.com"]);
const MAX = 12000;
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;
function ready(env) {
  return env.LEADS_ENABLED === "true" && !!env.EMAIL?.send &&
    !!env.TURNSTILE_SECRET && !!env.TURNSTILE_SITEKEY &&
    typeof env.NOTIFICATION_FROM === "string" &&
    env.NOTIFICATION_FROM.endsWith("@pactlawfirm.com");
}
function response(status,body,origin) {
  return new Response(JSON.stringify(body),{status,headers:{
    "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",
    "X-Content-Type-Options":"nosniff","Vary":"Origin",
    ...(ORIGINS.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}:{})
  }});
}
async function limitedBody(request) {
  if(Number(request.headers.get("content-length"))>MAX || !request.body) throw Error("size");
  const reader=request.body.getReader(); let count=0, chunks=[];
  while(true){const {done,value}=await reader.read();if(done)break;count+=value.length;
    if(count>MAX){await reader.cancel();throw Error("size")} chunks.push(value)}
  const bytes=new Uint8Array(count);let off=0;for(const v of chunks){bytes.set(v,off);off+=v.length}
  return JSON.parse(new TextDecoder().decode(bytes));
}
export default { async fetch(request,env) {
  const url=new URL(request.url), origin=request.headers.get("Origin")||"";
  if(!ORIGINS.has(origin)) return response(403,{ok:false},origin);
  if(!["/api/lead","/api/lead/ready"].includes(url.pathname))return response(404,{ok:false},origin);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"}});
  if(url.pathname==="/api/lead/ready"&&request.method==="GET")return response(200,ready(env)?{ready:true,sitekey:env.TURNSTILE_SITEKEY}:{ready:false},origin);
  if(request.method!=="POST"||url.pathname!=="/api/lead")return response(405,{ok:false},origin);
  if(!ready(env))return response(503,{ok:false,code:"unavailable"},origin);
  if(!(request.headers.get("Content-Type")||"").startsWith("application/json"))return response(415,{ok:false},origin);
  let data;try{data=await limitedBody(request)}catch{return response(400,{ok:false,code:"invalid"},origin)}
  if(!data||typeof data!=="object"||Array.isArray(data)||data.website)return response(400,{ok:false,code:"invalid"},origin);
  const email=typeof data.email==="string"?data.email.trim():"";
  const message=typeof data.message==="string"?data.message.trim():"";
  const token=typeof data.token==="string"?data.token:"";
  if(email.length>254||!emailPattern.test(email)||message.length<10||message.length>4000||
    /[\u0000\u000b\u000c\u000e-\u001f\u007f]/.test(message)||!token||token.length>2048) return response(400,{ok:false,code:"invalid"},origin);
  try{
    const ip=request.headers.get("CF-Connecting-IP");
    if(env.LEAD_RATE_LIMIT&&ip){const rate=await env.LEAD_RATE_LIMIT.limit({key:ip});if(!rate.success)return response(429,{ok:false,code:"rate"},origin)}
    const body=new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token});if(ip)body.set("remoteip",ip);
    const verify=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body});
    const check=await verify.json();
    if(!verify.ok||!check.success||!VALID_HOSTS.has(check.hostname)||check.action!=="pact_inquiry")return response(400,{ok:false,code:"verification"},origin);
    const reference="PACT-"+crypto.randomUUID().slice(0,12).toUpperCase();
    await env.EMAIL.send({
      from:{email:env.NOTIFICATION_FROM,name:"PACT Website"},
      to:OFFICE,replyTo:email,
      subject:"New website inquiry | "+reference,
      text:"Website inquiry (email supplied by visitor; not independently verified).\nReference: "+reference+"\nReply-to: "+email+"\nTime (UTC): "+new Date().toISOString()+"\n\n"+message
    });
    return response(200,{ok:true,reference},origin);
  }catch{return response(503,{ok:false,code:"delivery"},origin)}
}};