'use strict';
/* =========================================================
   Invoice Free del Obrero — accounts & cloud sync (MIT)
   Two ways to keep your data if you lose your phone:
   1) Email + password  (easy; data protected by your account)
   2) 12-word phrase    (max privacy; data is encrypted on the
      phone before upload — nobody, not even the app owner,
      can read it. Lose the phrase = lose the data.)
   Job photos stay on the device and are not uploaded.
   ========================================================= */
(function(){
const CFG=window.OBRERO_CONFIG||{};
const ENABLED=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase&&window.supabase.createClient);
let sb=null;
if(ENABLED){try{sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){console.warn(e)}}
const AKEY='obrero-account-v1';

Object.assign(L.en,{
rcTitle:'Your recovery code',rcWarn:'Your cloud copy is now encrypted on this phone with your password: we cannot read it without your password. Write this code on paper and keep it safe. If you forget your password, this code is the only way to get your data back.',rcSaved:'I wrote it down',
encOn:'🔒 Encrypted: only you can read your cloud copy.',encOff:'Your cloud copy is not encrypted yet.',encBtn:'Encrypt my cloud copy',encAsk:'Type your account password to encrypt your cloud copy.',
lockedMsg:'Your cloud copy is encrypted. Type your password once on this phone to keep syncing.',unlockBtn:'Unlock',
rcEnterTitle:'Type your recovery code',rcEnterSub:'Your password changed, so your encrypted copy needs the recovery code you wrote down.',rcLbl:'Recovery code',
rcBad:'That code does not open your data.',pwBad:'That password does not open your encrypted copy.',useRc:'Use my recovery code instead',
rcLost:'I lost my code: start over with the data on this phone',rcLostConfirm:'This replaces your cloud copy with what is on this phone. Continue?',

account:'Account & backup',accountSub:'Keep your data if you lose your phone',noAccount:'Not signed in. Data is only on this phone.',
createAccount:'Create account',haveAccount:'I have an account',signIn:'Sign in',signOut:'Sign out',
withEmail:'With email',withEmailSub:'Easy. Recover with your email if you forget the password.',
withPhrase:'With a 12-word phrase',withPhraseSub:'Max privacy. No email. Your data is encrypted on this phone. Lose the phrase = lose the data.',
emailLbl:'Email',passwordLbl:'Password (8+ characters)',forgot:'Forgot password?',sendReset:'Send reset email',
checkEmail:'Check your email to confirm your account, then sign in.',resetSent:'Reset email sent. Open the link on this phone.',
newPassword:'New password',savePassword:'Save new password',passwordSaved:'Password updated',
yourPhrase:'Your 12-word phrase',phraseWarn:'Write these 12 words on paper, in order, and keep them safe. They are the only key to your account. Anyone with them can see your invoices. We cannot recover them.',
notWallet:'This phrase is only for Invoice Free del Obrero. NEVER type your crypto wallet seed phrase here.',
wroteIt:'I wrote the 12 words on paper',next:'Next',confirmWords:'Confirm your phrase',typeWord:n=>`Word #${n}`,
wrongWords:'Those words don’t match. Check your paper.',enterPhrase:'Type your 12 words, separated by spaces',
badPhrase:'That phrase isn’t valid. Check spelling and order.',noVault:'No account found with that phrase.',
replaceLocal:'This phone already has data. Replace it with the data from your account?',replaceYes:'Yes, replace',
mode_email:'Signed in with email',mode_seed:'Signed in with 12-word phrase',lastSync:'Last sync',syncNow:'Sync now',
syncing:'Syncing…',synced:'Saved to cloud',syncFail:'Could not sync. Will retry when online.',never:'never',
signOutKeep:'Sign out (keep data on this phone)',signOutWipe:'Sign out and erase this phone',wipeConfirm:'Erase all invoices on this phone? They stay in your account.',
photosLocal:'Job photos stay on this phone. They are uploaded only when you share them with a customer.',protectBanner:'Protect your invoices: create a free account so you don’t lose them if you lose your phone.',
cloudOff:'Cloud accounts are not set up yet in this copy of the app.',wordlistFail:'Need internet to create or enter your phrase.',
emailPrivacy:'Your data is encrypted on this phone with your password before upload. We cannot read it without your password.',seedPrivacy:'Your data is encrypted on this phone before upload. Nobody else can read it.',
signedIn:'Signed in',created:'Account created',
mfaTitle:'Authenticator app (2-step)',mfaOffSub:'Optional. Adds a 6-digit code from an app like Aegis, 2FAS, Google Authenticator or Authy when you sign in.',
mfaOn:'2-step is ON',mfaTurnOn:'Turn on 2-step',mfaTurnOff:'Turn off 2-step',mfaScan:'1. Open your authenticator app and scan this code (or copy the key).',
mfaKey:'Key',mfaEnterCode:'2. Type the 6-digit code from the app',mfaVerify:'Verify and turn on',mfaEnabled:'2-step turned on',mfaDisabled:'2-step turned off',
mfaLoginCode:'Type the 6-digit code from your authenticator app',mfaBadCode:'Wrong or expired code. Try the new one.',
mfaLost:'Lost your authenticator? Write to the app owner from the email on your account to reset it.',copyKey:'Copy key'
});
Object.assign(L.es,{
rcTitle:'Tu código de rescate',rcWarn:'Tu copia en la nube ahora va cifrada en este teléfono con tu contraseña: no la podemos leer sin tu contraseña. Escribe este código en papel y guárdalo. Si olvidas tu contraseña, este código es la única forma de recuperar tus datos.',rcSaved:'Ya lo escribí',
encOn:'🔒 Cifrada: solo tú puedes leer tu copia en la nube.',encOff:'Tu copia en la nube todavía no está cifrada.',encBtn:'Cifrar mi copia en la nube',encAsk:'Escribe la contraseña de tu cuenta para cifrar tu copia en la nube.',
lockedMsg:'Tu copia en la nube está cifrada. Escribe tu contraseña una vez en este teléfono para seguir sincronizando.',unlockBtn:'Desbloquear',
rcEnterTitle:'Escribe tu código de rescate',rcEnterSub:'Tu contraseña cambió, así que tu copia cifrada necesita el código de rescate que escribiste en papel.',rcLbl:'Código de rescate',
rcBad:'Ese código no abre tus datos.',pwBad:'Esa contraseña no abre tu copia cifrada.',useRc:'Usar mi código de rescate',
rcLost:'Perdí mi código: empezar de nuevo con los datos de este teléfono',rcLostConfirm:'Esto reemplaza tu copia en la nube con lo que hay en este teléfono. ¿Continuar?',

account:'Cuenta y respaldo',accountSub:'Para no perder tus datos si pierdes el teléfono',noAccount:'Sin cuenta. Tus datos están solo en este teléfono.',
createAccount:'Crear cuenta',haveAccount:'Ya tengo cuenta',signIn:'Entrar',signOut:'Cerrar sesión',
withEmail:'Con email',withEmailSub:'Fácil. Si olvidas la contraseña, la recuperas con tu correo.',
withPhrase:'Con frase de 12 palabras',withPhraseSub:'Máxima privacidad. Sin correo. Tus datos se cifran en este teléfono. Si pierdes la frase, pierdes los datos.',
emailLbl:'Correo',passwordLbl:'Contraseña (8 o más caracteres)',forgot:'¿Olvidaste tu contraseña?',sendReset:'Enviar correo para cambiarla',
checkEmail:'Revisa tu correo para confirmar tu cuenta y luego entra.',resetSent:'Te enviamos un correo. Abre el link en este teléfono.',
newPassword:'Contraseña nueva',savePassword:'Guardar contraseña nueva',passwordSaved:'Contraseña actualizada',
yourPhrase:'Tu frase de 12 palabras',phraseWarn:'Escribe estas 12 palabras en papel, en orden, y guárdalas bien. Son la única llave de tu cuenta. Quien las tenga puede ver tus facturas. Nadie las puede recuperar.',
notWallet:'Esta frase es solo para Invoice Free del Obrero. NUNCA escribas aquí la frase de tu wallet de crypto.',
wroteIt:'Ya escribí las 12 palabras en papel',next:'Siguiente',confirmWords:'Confirma tu frase',typeWord:n=>`Palabra #${n}`,
wrongWords:'Esas palabras no coinciden. Revisa tu papel.',enterPhrase:'Escribe tus 12 palabras, separadas por espacios',
badPhrase:'Esa frase no es válida. Revisa cómo se escriben y el orden.',noVault:'No hay cuenta con esa frase.',
replaceLocal:'Este teléfono ya tiene datos. ¿Reemplazarlos con los de tu cuenta?',replaceYes:'Sí, reemplazar',
mode_email:'Sesión con email',mode_seed:'Sesión con frase de 12 palabras',lastSync:'Última sincronización',syncNow:'Sincronizar ahora',
syncing:'Sincronizando…',synced:'Guardado en la nube',syncFail:'No se pudo sincronizar. Se reintentará con internet.',never:'nunca',
signOutKeep:'Cerrar sesión (dejar datos en este teléfono)',signOutWipe:'Cerrar sesión y borrar este teléfono',wipeConfirm:'¿Borrar todas las facturas de este teléfono? Siguen guardadas en tu cuenta.',
photosLocal:'Las fotos del trabajo se quedan en este teléfono. Solo se suben cuando las compartes con un cliente.',protectBanner:'Protege tus facturas: crea una cuenta gratis para no perderlas si pierdes el teléfono.',
cloudOff:'Las cuentas en la nube todavía no están configuradas en esta copia de la app.',wordlistFail:'Necesitas internet para crear o escribir tu frase.',
emailPrivacy:'Tus datos se cifran en este teléfono con tu contraseña antes de subirse. No los podemos leer sin tu contraseña.',seedPrivacy:'Tus datos se cifran en este teléfono antes de subirse. Nadie más los puede leer.',
signedIn:'Sesión iniciada',created:'Cuenta creada',
mfaTitle:'App autenticadora (2 pasos)',mfaOffSub:'Opcional. Al entrar te pide un código de 6 dígitos de una app como Aegis, 2FAS, Google Authenticator o Authy.',
mfaOn:'2 pasos ACTIVADO',mfaTurnOn:'Activar 2 pasos',mfaTurnOff:'Desactivar 2 pasos',mfaScan:'1. Abre tu app autenticadora y escanea este código (o copia la llave).',
mfaKey:'Llave',mfaEnterCode:'2. Escribe el código de 6 dígitos de la app',mfaVerify:'Verificar y activar',mfaEnabled:'2 pasos activado',mfaDisabled:'2 pasos desactivado',
mfaLoginCode:'Escribe el código de 6 dígitos de tu app autenticadora',mfaBadCode:'Código incorrecto o vencido. Usa el nuevo.',
mfaLost:'¿Perdiste tu app autenticadora? Escribe al dueño de la app desde el correo de tu cuenta para restablecerla.',copyKey:'Copiar llave'
});

/* ---------- small crypto helpers ---------- */
const te=new TextEncoder(),td=new TextDecoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
function b64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function unb64(s){const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const sha256=async d=>new Uint8Array(await crypto.subtle.digest('SHA-256',d));
async function aesKey(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
async function encryptStr(keyB64,str){const k=await aesKey(unb64(keyB64));const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(str));return 'v1.'+b64(iv)+'.'+b64(ct)}
async function decryptStr(keyB64,s){const [v,iv,ct]=s.split('.');if(v!=='v1')throw new Error('format');const k=await aesKey(unb64(keyB64));return td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(iv)},k,unb64(ct)))}

/* ---------- 12-word phrase (BIP39 English list, 128-bit + checksum) ---------- */
let WL=null;
async function wordlist(){
  if(WL)return WL;
  for(const u of ['bip39-english.json','lib-bip39-en.json']){
    try{const r=await fetch(u);if(r.ok){const j=await r.json();if(Array.isArray(j)&&j.length===2048){WL=j;return WL}}}catch(e){}
  }
  throw new Error(t('wordlistFail'));
}
const bitsOf=u8=>[...u8].map(b=>b.toString(2).padStart(8,'0')).join('');
async function newPhrase(){
  const wl=await wordlist();const ent=crypto.getRandomValues(new Uint8Array(16));
  const bits=bitsOf(ent)+bitsOf(await sha256(ent)).slice(0,4);
  return Array.from({length:12},(_,i)=>wl[parseInt(bits.slice(i*11,i*11+11),2)]);
}
function normPhrase(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g,' ').trim().split(/\s+/).filter(Boolean)}
async function validPhrase(words){
  if(words.length!==12)return false;const wl=await wordlist();
  const idx=words.map(w=>wl.indexOf(w));if(idx.some(i=>i<0))return false;
  const bits=idx.map(i=>i.toString(2).padStart(11,'0')).join('');
  const ent=new Uint8Array(16);for(let i=0;i<16;i++)ent[i]=parseInt(bits.slice(i*8,i*8+8),2);
  return bitsOf(await sha256(ent)).slice(0,4)===bits.slice(128);
}
async function deriveFromPhrase(words){
  const base=await crypto.subtle.importKey('raw',te.encode(words.join(' ')),'PBKDF2',false,['deriveBits']);
  const m=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode('invoice-free-del-obrero/vault/v1'),iterations:210000,hash:'SHA-256'},base,512));
  return {vaultId:hex(await sha256(m.slice(0,16))),secret:hex(m.slice(16,32)),key:b64(m.slice(32,64))};
}

/* ---------- email accounts: encrypted with the password, plus a recovery code ----------
   A random data key encrypts the backup. That key is stored twice, locked with the password and locked with a
   recovery code shown once to the user. The server only keeps locked copies, so it cannot read anything. */
const RC_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRecovery(){const r=crypto.getRandomValues(new Uint8Array(20));let s='';r.forEach((x,i)=>{s+=RC_ABC[x%32];if(i%5===4&&i<19)s+='-'});return s}
function normRC(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
async function kdf(secret,saltB64){const base=await crypto.subtle.importKey('raw',te.encode(secret),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unb64(saltB64),iterations:210000,hash:'SHA-256'},base,256))}
async function makeEnvelope(password){const dk=b64(crypto.getRandomValues(new Uint8Array(32))),s=b64(crypto.getRandomValues(new Uint8Array(16))),rc=newRecovery();
  return {dk,rc,env:{e2:1,s,wp:await encryptStr(await kdf('pw:'+password,s),dk),wr:await encryptStr(await kdf('rc:'+normRC(rc),s),dk)}}}
async function openEnv(env,kind,secret){return decryptStr(await kdf((kind==='pw'?'pw:':'rc:')+(kind==='pw'?secret:normRC(secret)),env.s),kind==='pw'?env.wp:env.wr)}
function lockedErr(){const e=new Error('locked');e.locked=true;return e}
async function emailRaw(){const {data:{user}}=await sb.auth.getUser();if(!user)throw new Error('session');
  const {data,error}=await sb.from('user_data').select('data').eq('user_id',user.id).maybeSingle();if(error)throw error;
  if(!data)return null;let o=data.data;if(typeof o==='string'){try{o=JSON.parse(o)}catch(e){return null}}return o}

/* ---------- account state ---------- */
let ACC=null;
function loadAcc(){try{ACC=JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){ACC=null}}
function saveAcc(){try{ACC?localStorage.setItem(AKEY,JSON.stringify(ACC)):localStorage.removeItem(AKEY)}catch(e){}}
let syncState='idle';
const SYNC_KEYS=['profile','clients','jobs','docs','saved','wallet','expenses','recur','products','sales','workers','wpays','chainB','chainR']; /* store menu, sales and repeat invoices travel too */
function snapshot(){const data={};SYNC_KEYS.forEach(k=>data[k]=S[k]);return JSON.stringify({v:1,savedAt:(S.meta&&S.meta.savedAt)||Date.now(),data})}
function hasLocalData(){return Object.keys(S.docs).length+Object.keys(S.clients).length>0}
function applyRemote(obj){
  window.cloudApplying=true;
  SYNC_KEYS.forEach(k=>{if(obj.data[k])S[k]=obj.data[k]});
  S.profile.started=true;S.meta={...(S.meta||{}),savedAt:obj.savedAt};
  if(ACC){ACC.seen=obj.savedAt;ACC.seenLocal=obj.savedAt;saveAcc()}
  lang=S.profile.lang||lang;
  try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}
  window.cloudApplying=false;
  showWelcome=false;render();const top=stack[stack.length-1];if(top&&top.live)redrawSheet();
}

/* Two phones on one account: when the cloud copy was changed by the other phone, join both
   instead of letting one erase the other. Each record keeps the newer edit; records only on one phone are kept. */
function mergeRemote(r){
  window.cloudApplying=true;
  SYNC_KEYS.forEach(k=>{const rv=r.data&&r.data[k];if(!rv||typeof rv!=='object')return;
    if(k==='profile'){S.profile.nextInvoice=Math.max(+S.profile.nextInvoice||0,+rv.nextInvoice||0)||S.profile.nextInvoice;return}
    S[k]=S[k]||{};for(const [id,v] of Object.entries(rv)){const l=S[k][id];
      if(!l)S[k][id]=v;else if(v&&typeof v==='object'&&(+v.updatedAt||0)>(+l.updatedAt||0))S[k][id]=v}});
  S.meta={...(S.meta||{}),savedAt:Date.now()};
  try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}
  window.cloudApplying=false;
  render();const top=stack[stack.length-1];if(top&&top.live)redrawSheet();
}

/* ---------- server calls ---------- */
let lastRaw=null;
async function remoteGet(){
  if(!ACC)return null;
  if(ACC.mode==='seed'){
    const {data,error}=await sb.rpc('vault_get',{p_id:ACC.vaultId,p_secret:ACC.secret});
    if(error)throw error;if(!data||!data.length)return null;
    return JSON.parse(await decryptStr(ACC.key,data[0].data));
  }
  const raw=await emailRaw();lastRaw=raw;if(!raw)return null;
  if(!raw.e2)return raw;   /* older plain copy */
  if(!ACC.dk)throw lockedErr();
  try{const o=JSON.parse(await decryptStr(ACC.dk,raw.d));if(!ACC.envDirty){ACC.env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr};saveAcc()}return o}
  catch(e){delete ACC.dk;delete ACC.env;saveAcc();throw lockedErr()}   /* the key changed on another phone */
}
async function remotePut(){
  if(!ACC)return;
  /* look at the cloud first: if another phone saved since our last sync, join its changes before uploading */
  const cur=await remoteGet();
  if(cur&&cur.savedAt&&cur.savedAt!==ACC.seen&&cur.savedAt!==((S.meta&&S.meta.savedAt)||0))mergeRemote(cur);
  const payload=snapshot();
  if(ACC.mode==='seed'){
    const {error}=await sb.rpc('vault_put',{p_id:ACC.vaultId,p_secret:ACC.secret,p_data:await encryptStr(ACC.key,payload)});
    if(error)throw error;
  }else{
    const {data:{user}}=await sb.auth.getUser();if(!user)throw new Error('session');
    let body,raw=lastRaw; /* read just above by remoteGet; if that read failed we never get here */
    if(ACC.dk&&ACC.env){
      /* another phone may have changed the password lock: keep its newer lock, unless this phone just changed it */
      if(raw&&raw.e2&&!ACC.envDirty){if(raw.s===ACC.env.s)ACC.env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr};else{delete ACC.dk;delete ACC.env;saveAcc();throw lockedErr()}}
      body=JSON.stringify({...ACC.env,d:await encryptStr(ACC.dk,payload)});
    }
    else{if(raw&&raw.e2)throw lockedErr();body=payload}   /* never overwrite an encrypted copy with plain text */
    const {error}=await sb.from('user_data').upsert({user_id:user.id,data:body,updated_at:new Date().toISOString()});
    if(error)throw error;
  }
  ACC.envDirty=false;ACC.lastSync=Date.now();ACC.seen=JSON.parse(payload).savedAt;ACC.seenLocal=ACC.seen;saveAcc();
}
let pushT=null;
async function pushNow(showToast){
  if(!ENABLED||!ACC)return;clearTimeout(pushT);syncState='syncing';refreshAcct();
  try{await remotePut();syncState='ok';if(showToast)toast(t('synced'))}catch(e){console.warn(e);syncState=e&&e.locked?'locked':'fail';if(showToast)toast(e&&e.locked?t('lockedMsg'):t('syncFail'))}
  refreshAcct();
}
window.cloudSchedule=function(){if(!ENABLED||!ACC||window.cloudApplying)return;clearTimeout(pushT);pushT=setTimeout(()=>pushNow(false),20000)};
async function pullAndMerge(){
  if(!ENABLED||!ACC)return;
  try{const r=await remoteGet();if(!r){await pushNow(false);return}
    const localAt=(S.meta&&S.meta.savedAt)||0,localChanged=localAt!==(ACC.seenLocal||0);
    if(r.savedAt===ACC.seen){if(localChanged)await pushNow(false)}          /* nobody else changed the cloud */
    else if(!localChanged&&ACC.seen)applyRemote(r);                         /* only the other phone changed things */
    else if(!ACC.seen&&r.savedAt>localAt)applyRemote(r);                    /* first sync on this version of the app */
    else{mergeRemote(r);await pushNow(false)}                               /* both changed: join them */
    ACC.lastSync=Date.now();saveAcc();syncState='ok';
  }catch(e){console.warn(e);syncState=e&&e.locked?'locked':'fail'}
  refreshAcct();
}
window.addEventListener('online',()=>{if(ACC)pushNow(false)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&ACC&&pushT){pushNow(false)}else if(document.visibilityState==='visible'&&ACC&&Date.now()-(ACC.lastSync||0)>60000){pullAndMerge()}});

/* ---------- UI ---------- */
let rcShown='',pwPending='';
let view='menu',phrase=[],confirmIdx=[],pending=null,busy=false,mfa={checked:false,on:false,enroll:null,factorId:null},afterMfa=null;
async function mfaRefresh(){try{const {data}=await sb.auth.mfa.listFactors();const f=(data&&data.totp||[]).find(x=>x.status==='verified');mfa.on=!!f;mfa.factorId=f?f.id:null}catch(e){}mfa.checked=true}
async function mfaOff(){const {error}=await sb.auth.mfa.unenroll({factorId:mfa.factorId});if(error)throw error;await sb.auth.refreshSession().catch(()=>{});await mfaRefresh();toast(t('mfaDisabled'));redrawSheet()}
function qrSrc(q){q=String(q||'');const m=q.match(/^data:image\/svg\+xml;(?:utf-?8|charset=utf-?8),(.*)$/i);return m?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(m[1]):q}
async function needsMfa(){try{const {data}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();return data&&data.nextLevel==='aal2'&&data.currentLevel!=='aal2'}catch(e){return false}}
function refreshAcct(){const top=stack[stack.length-1];if(top&&top.acct)redrawSheet();if(tab==='more'||tab==='home')render()}
function field(id,label,type,val,extra){return `<div class="field"><label for="${id}">${label}</label><input class="in" id="${id}" type="${type}" value="${esc(val||'')}" ${extra||''}></div>`}
function accountSheet(start){view=start||'menu';return{live:false,acct:true,render(){
  const title=t('account');let body='';
  if(ACC&&rcShown&&view==='menu')view='rcShow';   /* never skip showing the recovery code */
  if(!ENABLED){body=`<p class="note">${t('cloudOff')}</p>`}
  else if(ACC&&view==='menu'){
    const ls=ACC.lastSync?new Date(ACC.lastSync).toLocaleString(lang==='es'?'es-MX':'en-US',{dateStyle:'medium',timeStyle:'short'}):t('never');
    body=`<div class="hero"><div class="no" style="font-size:24px">${t('mode_'+ACC.mode)}</div>${ACC.email?`<div class="due">${esc(ACC.email)}</div>`:''}</div>
    <p class="small">${ACC.mode==='seed'?t('seedPrivacy'):ACC.dk?t('emailPrivacy'):''} ${t('photosLocal')}</p>
    <div class="kv"><span>${t('lastSync')}</span><span>${syncState==='syncing'?t('syncing'):esc(ls)}</span></div>
    ${syncState==='fail'?`<p class="small red">${t('syncFail')}</p>`:''}
    ${ACC.mode==='email'?(syncState==='locked'?`<div class="note" style="border-color:var(--warn,#E0A83A)">${t('lockedMsg')}</div><button class="btn primary" data-act="acView" data-v="unlock">${t('unlockBtn')}</button>`:ACC.dk?`<p class="small green">${t('encOn')}</p>`:`<p class="small">${t('encOff')}</p><button class="btn" data-act="acView" data-v="encrypt">🔒 ${t('encBtn')}</button>`):''}
    ${ACC.mode==='email'?`<div class="group"><div class="gl">${t('mfaTitle')}</div>${!mfa.checked?'<p class="small">…</p>':mfa.on?`<p style="margin:0 0 8px"><b class="green">✓ ${t('mfaOn')}</b></p><button class="btn" data-act="acMfaOff">${t('mfaTurnOff')}</button>`:`<p class="small">${t('mfaOffSub')}</p><button class="btn" data-act="acMfaStart">${t('mfaTurnOn')}</button>`}</div>`:''}
    <div class="btns"><button class="btn primary wide" data-act="acSync">${t('syncNow')}</button>
    <button class="btn wide" data-act="acSignOut" data-v="keep">${t('signOutKeep')}</button>
    <div class="wide" id="wipeZone"><button class="btn bad" data-act="acAskWipe">${t('signOutWipe')}</button></div></div>`;
  }
  else if(view==='menu'||view==='create'||view==='login'){
    const login=view==='login';
    body=`<p class="small" style="margin-top:14px">${t('noAccount')}</p>
    <div class="seg" style="margin:14px 0"><button data-act="acView" data-v="create" aria-pressed="${!login}">${t('createAccount')}</button><button data-act="acView" data-v="login" aria-pressed="${login}">${t('haveAccount')}</button></div>
    <button class="item" style="width:100%;text-align:left;color:inherit" data-act="acView" data-v="${login?'emailLogin':'emailSignup'}"><b>${t('withEmail')}</b><br><span class="small">${t('withEmailSub')}</span></button>
    <button class="item" style="width:100%;text-align:left;color:inherit" data-act="${login?'acView':'acNewPhrase'}" data-v="seedLogin"><b>${t('withPhrase')}</b><br><span class="small">${t('withPhraseSub')}</span></button>`;
  }
  else if(view==='emailSignup'||view==='emailLogin'){
    const up=view==='emailSignup';
    body=`<div style="margin-top:14px"></div>${field('ac-email',t('emailLbl'),'email','','autocomplete="email" autocapitalize="off"')}${field('ac-pass',t('passwordLbl'),'password','',`autocomplete="${up?'new-password':'current-password'}" minlength="8"`)}
    <button class="btn primary" data-act="${up?'acEmailSignup':'acEmailLogin'}" ${busy?'disabled':''}>${up?t('createAccount'):t('signIn')}</button>
    ${up?`<p class="small">${t('emailPrivacy')} ${t('photosLocal')}</p>`:`<button class="linkbtn" data-act="acView" data-v="forgot">${t('forgot')}</button>`}`;
  }
  else if(view==='forgot'){
    body=`<div style="margin-top:14px"></div>${field('ac-email',t('emailLbl'),'email','','autocomplete="email" autocapitalize="off"')}<button class="btn primary" data-act="acSendReset">${t('sendReset')}</button>`;
  }
  else if(view==='recover'){
    body=`<div style="margin-top:14px"></div>${field('ac-newpass',t('newPassword'),'password','','autocomplete="new-password" minlength="8"')}<button class="btn primary" data-act="acSavePass">${t('savePassword')}</button>`;
  }
  else if(view==='rcShow'&&rcShown){
    body=`<h3 style="margin:16px 0 8px">${t('rcTitle')}</h3><p>${t('rcWarn')}</p>
    <div class="mono" style="font-size:20px;font-weight:700;text-align:center;letter-spacing:1px;padding:14px;border:1px dashed var(--line,#3a3f47);border-radius:12px;margin:12px 0;user-select:all">${esc(rcShown)}</div>
    <button class="btn" data-act="copy" data-v="${esc(rcShown)}">${t('copyKey')}</button>
    <label class="check"><input type="checkbox" id="ac-rcok"> ${t('rcSaved')}</label>
    <button class="btn primary" data-act="acRcDone">${t('next')}</button>`;
  }
  else if(view==='encrypt'||view==='unlock'){
    body=`<p style="margin-top:14px">${view==='encrypt'?t('encAsk'):t('lockedMsg')}</p>${field('ac-pass',t('passwordLbl'),'password','','autocomplete="current-password"')}
    <button class="btn primary" data-act="${view==='encrypt'?'acEncrypt':'acUnlock'}" ${busy?'disabled':''}>${view==='encrypt'?t('encBtn'):t('unlockBtn')}</button>
    ${view==='unlock'?`<button class="linkbtn" data-act="acView" data-v="rcEnter">${t('useRc')}</button>`:''}`;
  }
  else if(view==='rcEnter'){
    body=`<h3 style="margin:16px 0 8px">${t('rcEnterTitle')}</h3><p class="small">${t('rcEnterSub')}</p>${field('ac-rc',t('rcLbl'),'text','','autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"')}
    <button class="btn primary" data-act="acRcUse" ${busy?'disabled':''}>${t('unlockBtn')}</button>
    <div id="rcLostZone" style="margin-top:14px"><button class="linkbtn" data-act="acRcLostAsk">${t('rcLost')}</button></div>`;
  }
  else if(view==='seedShow'){
    body=`<div class="note" style="color:var(--bad);border-color:var(--bad)">${t('notWallet')}</div>
    <p>${t('phraseWarn')}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:14px 0">${phrase.map((w,i)=>`<div class="mono" style="font-size:15px"><span class="small">${i+1}.</span> <b>${esc(w)}</b></div>`).join('')}</div>
    <label class="check"><input type="checkbox" id="ac-wrote"> ${t('wroteIt')}</label>
    <button class="btn primary" data-act="acSeedNext">${t('next')}</button>`;
  }
  else if(view==='seedConfirm'){
    body=`<h3 style="margin:16px 0 8px">${t('confirmWords')}</h3>${confirmIdx.map(i=>field('ac-w'+i,t('typeWord',i+1),'text','','autocapitalize="off" autocomplete="off" spellcheck="false"')).join('')}
    <button class="btn primary" data-act="acSeedConfirm" ${busy?'disabled':''}>${t('createAccount')}</button>`;
  }
  else if(view==='seedLogin'){
    body=`<div class="note" style="color:var(--bad);border-color:var(--bad)">${t('notWallet')}</div>
    <div class="field"><label for="ac-phrase">${t('enterPhrase')}</label><textarea class="in mono" id="ac-phrase" style="min-height:120px" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></div>
    <button class="btn primary" data-act="acSeedLogin" ${busy?'disabled':''}>${t('signIn')}</button>`;
  }
  else if(view==='mfaEnroll'&&mfa.enroll){
    body=`<p style="margin-top:14px">${t('mfaScan')}</p>
    <div class="qr" style="width:220px;margin:0 auto"><img src="${esc(qrSrc(mfa.enroll.qr))}" alt="QR" style="width:100%;display:block"></div>
    <div class="kv"><span>${t('mfaKey')}</span><span class="mono" style="word-break:break-all">${esc(mfa.enroll.secret)}</span></div>
    <button class="btn" data-act="copy" data-v="${esc(mfa.enroll.secret)}">${t('copyKey')}</button>
    ${field('ac-code',t('mfaEnterCode'),'text','','inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
    <button class="btn primary" data-act="acMfaVerify" ${busy?'disabled':''}>${t('mfaVerify')}</button>`;
  }
  else if(view==='mfaLogin'){
    body=`<div style="margin-top:14px"></div>${field('ac-code',t('mfaLoginCode'),'text','','inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
    <button class="btn primary" data-act="acMfaLogin" ${busy?'disabled':''}>${t('signIn')}</button><p class="small">${t('mfaLost')}</p>`;
  }
  else if(view==='replace'){
    body=`<p style="margin-top:16px">${t('replaceLocal')}</p><div class="btns"><button class="btn" data-act="acSignOut">${t('cancel')}</button><button class="btn primary" data-act="acReplace">${t('replaceYes')}</button></div>`;
  }
  return sheetHead(title,{close:true})+`<div class="wrap sheet-b">${body}</div>`;
}}}

async function finishLogin(acc,isNew){
  if(acc.mode==='email'&&!isNew&&await needsMfa()){afterMfa=acc;view='mfaLogin';redrawSheet();return}
  const pw=acc.pw;delete acc.pw;   /* the password is used here only, never stored */
  if(acc.mode==='email'&&pw){
    const raw=isNew?null:await emailRaw(); /* a failed read stops here instead of making a new lock */
    if(raw&&raw.e2){try{acc.dk=await openEnv(raw,'pw',pw);acc.env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr}}catch(e){ACC=acc;saveAcc();pwPending=pw;view='rcEnter';redrawSheet();return}}
    else{const m=await makeEnvelope(pw);acc.dk=m.dk;acc.env=m.env;acc.envDirty=true;rcShown=m.rc}
  }
  ACC=acc;saveAcc();if(acc.mode==='email')mfaRefresh().then(()=>{const top=stack[stack.length-1];if(top&&top.acct)redrawSheet()});
  if(isNew){await pushNow(false);toast(t('created'));view=rcShown?'rcShow':'menu';redrawSheet();return}
  const r=await remoteGet();
  if(!r){if(acc.mode==='seed'){ACC=null;saveAcc();throw new Error(t('noVault'))}await pushNow(false);toast(t('signedIn'));view='menu';redrawSheet();return}
  if(hasLocalData()&&JSON.stringify(r.data.docs)!==JSON.stringify(S.docs)){pending=r;view='replace';redrawSheet();return}
  applyRemote(r);ACC.lastSync=Date.now();saveAcc();if(rcShown)pushNow(false);toast(t('signedIn'));view=rcShown?'rcShow':'menu';redrawSheet();
}
async function run(fn){if(busy)return;busy=true;const v0=view;try{await fn()}catch(e){toast(e.message||String(e))}busy=false;if(view!==v0)redrawSheet()}
const val=id=>{const el=document.getElementById(id);return el?el.value.trim():''};

Object.assign(A,{
  accountOpen:()=>{showSheet(accountSheet());if(ACC&&ACC.mode==='email'&&ENABLED)mfaRefresh().then(()=>{const top=stack[stack.length-1];if(top&&top.acct)redrawSheet()})},
  welcomeLogin:()=>{S.profile.started=true;showWelcome=false;persist();render();showSheet(accountSheet('login'))},
  acView:e=>{view=e.dataset.v;redrawSheet()},
  acNewPhrase:()=>run(async()=>{phrase=await newPhrase();view='seedShow'}),
  acSeedNext:()=>{if(!document.getElementById('ac-wrote').checked){toast(t('wroteIt'));return}const s=new Set();while(s.size<3)s.add(Math.floor(Math.random()*12));confirmIdx=[...s].sort((a,b)=>a-b);view='seedConfirm';redrawSheet()},
  acSeedConfirm:()=>run(async()=>{
    if(!confirmIdx.every(i=>normPhrase(val('ac-w'+i))[0]===phrase[i]))throw new Error(t('wrongWords'));
    const d=await deriveFromPhrase(phrase);
    const {data}=await sb.rpc('vault_get',{p_id:d.vaultId,p_secret:d.secret});
    phrase=[];await finishLogin({mode:'seed',...d},!(data&&data.length));
  }),
  acSeedLogin:()=>run(async()=>{
    const words=normPhrase(val('ac-phrase'));
    if(!(await validPhrase(words)))throw new Error(t('badPhrase'));
    const d=await deriveFromPhrase(words);await finishLogin({mode:'seed',...d},false);
  }),
  acEmailSignup:()=>run(async()=>{
    const email=val('ac-email'),password=val('ac-pass');if(password.length<8)throw new Error(t('passwordLbl'));
    const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
    if(error)throw error;
    if(!data.session){toast(t('checkEmail'));view='emailLogin';return}
    await finishLogin({mode:'email',email,pw:password},true);
  }),
  acEmailLogin:()=>run(async()=>{
    const email=val('ac-email'),password=val('ac-pass');
    const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;
    await finishLogin({mode:'email',email,pw:password},false);
  }),
  acSendReset:()=>run(async()=>{const {error}=await sb.auth.resetPasswordForEmail(val('ac-email'),{redirectTo:location.origin+location.pathname});if(error)throw error;toast(t('resetSent'));view='emailLogin'}),
  acSavePass:()=>run(async()=>{const p=val('ac-newpass');if(p.length<8)throw new Error(t('passwordLbl'));const {data,error}=await sb.auth.updateUser({password:p});if(error)throw error;toast(t('passwordSaved'));await finishLogin({mode:'email',email:data.user&&data.user.email,pw:p},false)}),
  acRcDone:()=>{if(!document.getElementById('ac-rcok').checked){toast(t('rcSaved'));return}rcShown='';view='menu';redrawSheet();pushNow(false)},
  acEncrypt:()=>run(async()=>{const pw=val('ac-pass');if(!pw)throw new Error(t('passwordLbl'));
    const {error}=await sb.auth.signInWithPassword({email:ACC.email,password:pw});if(error)throw new Error(t('pwBad'));
    if(await needsMfa()){afterMfa={mode:'email',email:ACC.email,pw};view='mfaLogin';return}
    const raw=await emailRaw();if(raw&&raw.e2){ACC.dk=await openEnv(raw,'pw',pw).catch(()=>{throw new Error(t('pwBad'))});ACC.env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr};saveAcc();await pullAndMerge();view='menu';return}
    const m=await makeEnvelope(pw);ACC.dk=m.dk;ACC.env=m.env;ACC.envDirty=true;saveAcc();rcShown=m.rc;await pushNow(false);view='rcShow'}),
  acUnlock:()=>run(async()=>{const pw=val('ac-pass');const raw=await emailRaw();if(!raw||!raw.e2){view='menu';return}
    try{ACC.dk=await openEnv(raw,'pw',pw)}catch(e){throw new Error(t('pwBad'))}ACC.env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr};saveAcc();syncState='idle';await pullAndMerge();toast(t('signedIn'));view='menu'}),
  acRcUse:()=>run(async()=>{const rc=val('ac-rc');const raw=await emailRaw();if(!raw||!raw.e2){view='menu';return}
    let dk;try{dk=await openEnv(raw,'rc',rc)}catch(e){throw new Error(t('rcBad'))}
    let env={e2:1,s:raw.s,wp:raw.wp,wr:raw.wr};
    if(pwPending){env.wp=await encryptStr(await kdf('pw:'+pwPending,raw.s),dk);pwPending=''}   /* lock it again with the new password */
    ACC.dk=dk;ACC.env=env;ACC.envDirty=true;saveAcc();syncState='idle';
    const r=await remoteGet();if(r&&r.savedAt>((S.meta&&S.meta.savedAt)||0))applyRemote(r);await pushNow(false);toast(t('signedIn'));view='menu'}),
  acRcLostAsk:()=>{document.getElementById('rcLostZone').innerHTML=`<div class="confirm"><p style="margin:0 0 10px">${t('rcLostConfirm')}</p>${pwPending?'':field('ac-pass',t('passwordLbl'),'password','','autocomplete="current-password"')}<div class="btns" style="margin:0"><button class="btn" data-act="acView" data-v="menu">${t('cancel')}</button><button class="btn bad" data-act="acRcLost">${t('yesDel')}</button></div></div>`},
  acRcLost:()=>run(async()=>{const pw=pwPending||val('ac-pass');
    if(!pw)throw new Error(t('passwordLbl'));
    const m=await makeEnvelope(pw);pwPending='';ACC.dk=m.dk;ACC.env=m.env;ACC.envDirty=true;saveAcc();rcShown=m.rc;syncState='idle';await pushNow(false);view='rcShow'}),
  acReplace:()=>{if(pending){applyRemote(pending);pending=null;ACC.lastSync=Date.now();saveAcc();toast(t('signedIn'))}view='menu';redrawSheet()},
  acSync:()=>pushNow(true),
  acMfaStart:()=>run(async()=>{
    try{const {data:l}=await sb.auth.mfa.listFactors();for(const f of (l&&l.all||[]).filter(f=>f.factor_type==='totp'&&f.status!=='verified'))await sb.auth.mfa.unenroll({factorId:f.id})}catch(e){}
    const {data,error}=await sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Invoice Free del Obrero '+Date.now()});if(error)throw error;
    mfa.enroll={id:data.id,qr:data.totp.qr_code,secret:data.totp.secret};view='mfaEnroll';
  }),
  acMfaVerify:()=>run(async()=>{
    const code=val('ac-code').replace(/\D/g,'');const {error}=await sb.auth.mfa.challengeAndVerify({factorId:mfa.enroll.id,code});
    if(error)throw new Error(t('mfaBadCode'));mfa.enroll=null;await mfaRefresh();toast(t('mfaEnabled'));view='menu';
  }),
  acMfaOff:()=>run(async()=>{
    if(!mfa.factorId)return;
    if(await needsMfa()){afterMfa={off:true};view='mfaLogin';return}
    await mfaOff();
  }),
  acMfaLogin:()=>run(async()=>{
    const code=val('ac-code').replace(/\D/g,'');
    const {data:l,error:e1}=await sb.auth.mfa.listFactors();if(e1)throw e1;
    const f=(l.totp||[]).find(x=>x.status==='verified');if(!f)throw new Error(t('mfaBadCode'));
    const {error}=await sb.auth.mfa.challengeAndVerify({factorId:f.id,code});if(error)throw new Error(t('mfaBadCode'));
    const a=afterMfa;afterMfa=null;
    if(a&&a.off){await mfaOff();view='menu';return}
    await finishLogin(a||{mode:'email',email:ACC&&ACC.email},false);
  }),
  acSignOut:async()=>{if(ACC&&ACC.mode==='email'){try{await sb.auth.signOut()}catch(e){}}ACC=null;saveAcc();view='menu';redrawSheet();render()},
  acAskWipe:()=>{document.getElementById('wipeZone').innerHTML=`<div class="confirm"><p style="margin:0 0 10px">${t('wipeConfirm')}</p><div class="btns" style="margin:0"><button class="btn" data-act="back0">${t('cancel')}</button><button class="btn bad" data-act="acWipe">${t('yesDel')}</button></div></div>`},
  acWipe:async()=>{await pushNow(false);if(ACC&&ACC.mode==='email'){try{await sb.auth.signOut()}catch(e){}}ACC=null;saveAcc();try{localStorage.removeItem(LKEY);Object.keys(localStorage).filter(k=>/^obrero-/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}try{indexedDB.deleteDatabase('obrero-photos')}catch(e){}setTimeout(()=>location.reload(),300)}
});

/* hooks used by index.html */
window.cloudEnabled=()=>ENABLED;
window.cloudHasAccount=()=>!!ACC;
window.cloudWelcomeButtons=()=>ENABLED?`<button class="btn outline" data-act="welcomeLogin">${t('haveAccount')}</button>`:'';
window.cloudHomeBanner=()=>ENABLED&&!ACC&&hasLocalData()?`<div class="banner" style="border-color:var(--accent)">${ic('user',2)}<div><p>${t('protectBanner')}</p><button class="textbtn" data-act="accountOpen">${t('createAccount')}</button></div></div>`:'';
window.cloudMoreRow=()=>ENABLED?`<button class="mrow" data-act="accountOpen"><span>${t('account')}</span><span class="small">${ACC?t('mode_'+ACC.mode):t('accountSub')}</span></button>`:'';

/* boot */
loadAcc();
if(ENABLED){
  sb.auth.onAuthStateChange((ev)=>{if(ev==='PASSWORD_RECOVERY'){showWelcome=false;S.profile.started=true;render();showSheet(accountSheet('recover'))}});
  if(ACC)pullAndMerge();
  render();
}
})();
