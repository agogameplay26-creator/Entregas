import{initializeApp}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import{getAuth,signInWithEmailAndPassword as entrar,createUserWithEmailAndPassword as criar,signOut,onAuthStateChanged,sendEmailVerification,sendPasswordResetEmail}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import{getFirestore,doc,setDoc,updateDoc,addDoc,deleteDoc,collection,query,where,onSnapshot}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyAHQrGZmvalefHtJAAN8CrL8ww1vCah7jo",authDomain:"entregas-9c393.firebaseapp.com",projectId:"entregas-9c393",appId:"1:859920840964:web:c526f1982489b5d43a7851"},document.body.dataset.app);
const auth=getAuth(app),db=getFirestore(app),T=document.body.dataset.app;
const $=i=>document.getElementById(i),V=i=>$(i).value.trim(),say=t=>{const m=$('msg');m.textContent=t;clearTimeout(m.x);if(t)m.x=setTimeout(()=>m.textContent='',6000)};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
const card=h=>`<div class="c">${h}</div>`,btn=(a,i,t)=>`<button data-a="${a}" data-i="${i}">${t}</button>`;
let uid,eu,areas=[],ped={},users={},subs=[],partes=[],rec={},pix='',aba='';
const ERROS={'auth/invalid-email':'E-mail inválido. Confira se está completo.','auth/invalid-credential':'E-mail ou senha incorretos.','auth/email-already-in-use':'Esse e-mail já tem conta. Toque em Entrar.','auth/weak-password':'A senha precisa de 6 ou mais caracteres.','auth/missing-password':'Digite a senha.','permission-denied':'Ação não permitida. Atualize a página e tente de novo.'};
const falha=e=>say(ERROS[e.code]||'Não deu certo ('+(e.code||e.message)+').');
const ouvir=(ref,f)=>subs.push(onSnapshot(ref,f,falha));
const pedidos=q=>{let meus={};partes.push(()=>meus);ouvir(q,s=>{meus={};s.forEach(d=>meus[d.id]={...d.data(),id:d.id});ped=Object.assign({},...partes.map(f=>f()));draw()})};

document.head.querySelector('style').textContent=`:root{color-scheme:light}body{margin:0 auto;max-width:480px;padding:0 16px 90px;background:#f2f4f7;color:#17222e;font:16px/1.45 system-ui,sans-serif}
h1{margin:0 -16px 16px;padding:22px 16px;background:#14213d;color:#fff;font-size:1.35rem;border-bottom:4px solid #ffc400}h2{font-size:1.05rem;margin:24px 0 8px}
input,select{font:inherit;width:100%;box-sizing:border-box;padding:14px;margin-top:10px;border:1px solid #cfd6e0;border-radius:12px;background:#fff;color:#17222e}
button{font:inherit;font-weight:700;width:100%;padding:15px;margin-top:10px;border:0;border-radius:12px;background:#ffc400;color:#14213d}button:disabled{opacity:.5}
button[data-a=sair],button[data-a=modo],button[data-a=reenviar]{background:#fff;border:1px solid #cfd6e0}button[data-a=sair]{margin-top:32px;color:#a32626}
nav{display:flex;margin:0 -16px 8px;position:sticky;top:0;background:#fff}button[data-a=aba]{flex:1;border:0;border-radius:0;margin:0;padding:12px 2px;font-size:.85rem}
.bola{display:inline-block;min-width:18px;margin-left:4px;border-radius:9px;background:#d92d20;color:#fff;font:700 .75rem/18px system-ui}.bola:empty{display:none}button[data-a=aba].on{background:#14213d;color:#fff}
label{display:block;margin-top:12px;font-size:.9rem}label input{width:auto;margin:0 6px 0 0}
.c{background:#fff;border:1px solid #e2e7ee;border-radius:16px;padding:16px;margin-top:10px}small{color:#5b6878}
.preco{font-size:1.5rem;font-weight:800;margin:6px 0}.st{display:inline-block;padding:3px 10px;border-radius:20px;font-size:.8rem;font-weight:700;background:#fff0b8}.st.aceito{background:#d5e6ff}.st.entregue{background:#d3f2dc}
#msg{position:fixed;left:16px;right:16px;bottom:16px;max-width:448px;margin:auto;padding:14px;border-radius:12px;background:#14213d;color:#fff}#msg:empty{display:none}
.zap{display:block;margin-top:8px;padding:11px;border-radius:12px;background:#1f8f4e;color:#fff;font-weight:700;text-align:center;text-decoration:none}button[data-a=cancelar]{background:#fdecec;color:#a32626}
body{font-size:14px}h1{padding:14px 16px;font-size:1.15rem}h2{margin:14px 0 4px;font-size:.95rem}.c{padding:10px 12px;margin-top:8px;border-radius:12px}.preco{font-size:1.1rem;margin:2px 0}
input,select{padding:11px}button{padding:11px;margin-top:8px}.linha{display:flex;gap:8px}button[data-a=apagarU],button[data-a=apagarP],button[data-a=limpar],button[data-a=aprovar]{padding:7px;font-size:.85rem}
button[data-a=apagarU],button[data-a=apagarP],button[data-a=limpar]{background:#fdecec;color:#a32626}button[data-a=esqueci]{background:none;text-decoration:underline}
.boas{padding:12px 0 4px;text-align:center}.boas h2{font-size:1.4rem;margin:8px 0}.centro{text-align:center}
.foto{width:120px;height:120px;border-radius:50%;object-fit:cover;margin:8px auto;display:flex;align-items:center;justify-content:center;background:#eef1f5;color:#5b6878;border:3px solid #ffc400}
.mini{width:40px;height:40px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:10px}
.arq{padding:12px;border:2px dashed #cfd6e0;border-radius:12px;font-weight:700}.arq input{display:none}`;

let logo='',modo='entrar';
auth.languageCode='pt-BR';
const TITULO=document.querySelector('h1').textContent;
const img=(u,c)=>String(u||'').startsWith('data:image/')?`<img class="${c}" src="${E(u)}" alt="">`:'';
document.addEventListener('change',e=>{if(e.target.id!='logo'||!e.target.files[0])return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=200;const m=Math.min(i.width,i.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,200,200);x.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,200,200);logo=c.toDataURL('image/jpeg',.8);$('previa').innerHTML=img(logo,'foto');URL.revokeObjectURL(i.src)};i.onerror=()=>say('Não consegui abrir essa imagem.');i.src=URL.createObjectURL(e.target.files[0])});

const sec2=t=>`<h2>${t}</h2>`;
const dados=()=>T=='loja'?sec2('Sua loja')+'<div id="previa">'+(img(logo,'foto')||'<div class="foto">Sua logo</div>')+'</div><label class="arq">Escolher foto da logo<input id="logo" type="file" accept="image/*"></label><input id="nome" placeholder="Nome da lanchonete ou loja"><input id="fone" type="tel" placeholder="WhatsApp com DDD"><input id="ender" placeholder="Endereço da loja (rua, número, bairro)">':sec2('Seus dados')+'<input id="nome" placeholder="Nome completo"><input id="fone" type="tel" placeholder="WhatsApp com DDD">'+sec2('Seu veículo')+'<select id="vei"><option>Moto</option><option>Bicicleta</option></select><input id="cnh" placeholder="CNH (só para moto)"><label><input type="checkbox" id="ac"> Não vou trabalhar sob efeito de álcool ou drogas e respondo pela minha condução. Se for de moto, tenho 21 anos, 2 anos de categoria A, curso de motofrete e colete.</label>';
function ler(){const u={nome:V('nome'),fone:V('fone'),tipo:T,ok:false,veiculo:'',cnh:''};
if(!u.nome||u.fone.replace(/\D/g,'').length<10){say('Preencha o nome e o WhatsApp com DDD.');return}
if(T=='loja'){u.logo=logo;u.ender=V('ender');if(!logo||!u.ender){say('Coloque a logo e o endereço da loja.');return}}
else{u.veiculo=V('vei');u.cnh=u.veiculo=='Moto'?V('cnh'):'';if(!$('ac').checked||(u.veiculo=='Moto'&&!u.cnh)){say('Preencha a CNH e marque a declaração.');return}}
return u}

function tela(){
document.querySelector('h1').innerHTML=T=='loja'&&uid&&eu?.tipo=='loja'?img(eu.logo,'mini')+E(eu.nome):E(TITULO);
if(!uid){const antes=$('email')?.value||'',novo=modo=='criar'&&T!='admin';
$('v').innerHTML=novo?`<div class="c">${dados()}<h2>Acesso</h2><input id="email" type="email" autocomplete="email" placeholder="E-mail"><input id="senha" type="password" placeholder="Senha (6 ou mais)"><input id="senha2" type="password" placeholder="Repita a senha"><label><input type="checkbox" id="ver">Mostrar senha</label>${btn('criar','','Criar minha conta')}</div>`+btn('modo','','← Voltar'):`<div class="boas"><h2>${{loja:'Sua loja, entregas em um toque',motoboy:'Faça entregas na sua cidade',admin:'Painel do administrador'}[T]}</h2><small>Entre na sua conta</small></div><div class="c"><input id="email" type="email" autocomplete="email" placeholder="E-mail"><input id="senha" type="password" placeholder="Senha"><label><input type="checkbox" id="ver">Mostrar senha</label>${btn('entrar','','Entrar')}${btn('esqueci','','Esqueci minha senha')}</div>`+(T=='admin'?'':btn('modo','','Criar conta'));
window.scrollTo(0,0);
$('email').value=antes;$('ver').onchange=e=>document.querySelectorAll('#senha,#senha2').forEach(c=>c.type=e.target.checked?'text':'password');return}
if(T!='admin'&&!auth.currentUser.emailVerified)return $('v').innerHTML=`<div class="c centro"><h2>Confirme seu e-mail</h2><p>Enviamos um link para <b>${E(auth.currentUser.email)}</b>. Toque nele e volte aqui. Olhe também o spam.</p>${btn('verificado','','Já confirmei')}${btn('reenviar','','Enviar de novo')}</div>`+btn('sair','','Sair');
const barra=l=>{if(!l.some(a=>a[0]==aba))aba=l[0][0];return '<nav>'+l.map(([k,n])=>btn('aba',k,n+'<i class="bola" id="b_'+k+'"></i>')).join('')+'</nav>'};
const sec=(k,h)=>`<section data-s="${k}">${h}</section>`;
if(T=='admin'){$('v').innerHTML=barra([['ent','Entregas'],['lojas','Lojas'],['moto','Motoboys'],['rec','Recargas'],['pre','Preços']])+sec('ent','<div id="resumo"></div>'+btn('limpar','','Apagar todas as entregas e recargas'))+sec('lojas','<div id="lista"></div>')+sec('moto','<div id="moto"></div>')+sec('rec','<input id="chave" placeholder="Sua chave Pix">'+btn('salvarpix','','Salvar Pix')+'<div id="recs"></div>')+sec('pre','<div id="precos"></div><input id="bn" placeholder="Bairro"><input id="bp" type="number" placeholder="Preço (R$)"><input id="bt" type="number" placeholder="Sua taxa (R$)">'+btn('bairro','','Salvar bairro'))+`<p><small>Seu ID: ${E(uid)}</small></p>`+btn('sair','','Sair');return draw()}
if(!eu)return $('v').innerHTML='<div class="c"><h2>Complete o cadastro</h2>'+dados()+btn('salvar','','Enviar cadastro')+'</div>'+btn('sair','','Sair');
if(eu.tipo!=T)return $('v').innerHTML=card('Essa conta é de outro app.')+btn('sair','','Sair');
if(!eu.ok)return $('v').innerHTML=card('Cadastro em análise. Aguarde a aprovação.')+btn('sair','','Sair');
$('v').innerHTML=(T=='loja'?barra([['novo','Chamar'],['ent','Entregas'],['rec','Recarga']])+sec('novo','<div class="c"><input id="end" placeholder="Endereço da entrega"><select id="area"></select>'+btn('chamar','','Chamar entregador')+'</div>')+sec('ent','<div id="lista"></div>')+sec('rec','<div id="saldo"></div><div id="pix"></div>'+btn('copiar','','Copiar chave Pix')+'<input id="valor" type="number" placeholder="Valor pago (R$)">'+btn('recarregar','','Já paguei')+'<div id="hist"></div>'):barra([['disp','Disponíveis'],['ent','Minhas corridas']])+sec('disp','<div id="disp"></div>')+sec('ent','<div id="lista"></div>'))+btn('sair','','Sair');
draw()}

let som,vistos=new Set(),inicio=Date.now();
document.addEventListener('click',()=>{som=som||new AudioContext();som.resume()});
function apito(){if(!som)return;[0,.25].forEach(t=>{const o=som.createOscillator();o.frequency.value=880;o.connect(som.destination);o.start(som.currentTime+t);o.stop(som.currentTime+t+.15)});navigator.vibrate?.(300)}
function avisos(){const P=Object.values(ped),C=Object.values(rec),U=Object.values(users),abertos=P.filter(p=>p.st=='aberto');
const g=T=='admin'?{ent:abertos,lojas:U.filter(u=>!u.ok&&u.tipo=='loja'),moto:U.filter(u=>!u.ok&&u.tipo=='motoboy'),rec:C.filter(r=>!r.ok)}:T=='loja'?{ent:P.filter(p=>p.st=='aceito')}:{disp:abertos,ent:P.filter(p=>p.st=='aceito')};
let novo=false;for(const k in g){g[k].forEach(x=>{const id=k+x.id;if(!vistos.has(id)){vistos.add(id);novo=true}});const b=$('b_'+k);if(b)b.textContent=g[k].length||''}
if(novo&&Date.now()-inicio>4000)apito()}

function draw(){
avisos();
document.querySelectorAll('[data-s]').forEach(e=>e.hidden=e.dataset.s!=aba);
document.querySelectorAll('[data-a=aba]').forEach(b=>b.classList.toggle('on',b.dataset.i==aba));
const l=Object.values(ped).sort((a,b)=>b.q-a.q);
const info=p=>`<span class="st ${E(p.st)}">${{aberto:'Aguardando',aceito:'Em entrega',entregue:'Entregue'}[p.st]}</span><div class="preco">${img(p.logo,'mini')}${R(p.p)}</div><b>${E(p.areaNome)}</b><br>${E(p.end)}<br><small>${p.coleta?'Retirar em: '+E(p.coleta)+'<br>':''}${E(p.lojaNome)}${p.boyNome?' · Entregador: '+E(p.boyNome):''}</small>`;
const s=$('area');if(s){const v=s.value;s.innerHTML=areas.map((a,i)=>`<option value="${i}">${E(a.n)}: ${R(a.p)}</option>`).join('');if(v)s.value=v}
if($('precos'))$('precos').innerHTML=areas.map(a=>card(`${E(a.n)}: ${R(a.p)} (sua taxa ${R(a.t)})`)).join('');
if($('resumo'))$('resumo').innerHTML=card('Sua receita: <b>'+R(l.filter(p=>p.st=='entregue').reduce((n,p)=>n+p.t,0))+'</b>')+l.map(p=>card(info(p)+btn('apagarP',p.id,'Apagar'))).join('');
const R2=Object.values(rec).sort((a,b)=>b.q-a.q);
const saldo=id=>R2.filter(r=>r.loja==id&&r.ok).reduce((n,r)=>n+r.v,0)-l.filter(p=>p.loja==id).reduce((n,p)=>n+p.t,0);
const rc=r=>`${E(r.lojaNome)}: <b>${R(r.v)}</b><br><small>${new Date(r.q).toLocaleString('pt-BR')} - ${r.ok?'confirmada':'aguardando'}</small>`;
if($('saldo')){$('saldo').innerHTML=card('Seu saldo: <b>'+R(saldo(uid))+'</b>');$('pix').innerHTML=card(pix?'Chave Pix: <b>'+E(pix)+'</b>':'Chave Pix ainda não cadastrada.');$('hist').innerHTML=R2.map(r=>card(rc(r))).join('')}
if($('recs'))$('recs').innerHTML=(pix?card('Pix atual: '+E(pix)):'')+Object.values(users).filter(u=>u.tipo=='loja').map(u=>card(E(u.nome)+' - saldo '+R(saldo(u.id)))).join('')+R2.map(r=>card(rc(r)+(r.ok?'':btn('confirmar',r.id,'Confirmar (conferi no banco)')))).join('');
if(!$('lista'))return;
const zap=(f,t)=>{let n=String(f||'').replace(/\D/g,'');if(!n)return '';if(!(n.startsWith('55')&&n.length>11))n='55'+n;return `<a class="zap" target="_blank" rel="noopener" href="https://wa.me/${n}">WhatsApp ${t}</a>`};
const extra=p=>T=='motoboy'&&p.boy==uid&&p.st=='aceito'?zap(p.zap,'da loja'):T=='loja'?(p.st=='aceito'?zap(p.boyFone,'do entregador'):p.st=='aberto'?btn('cancelar',p.id,'Cancelar chamado'):''):'';
const um=p=>card(info(p)+extra(p)+(T=='motoboy'?`<br>Você recebe <b>${R(p.p-p.t)}</b>`+(p.st=='aberto'?btn('aceitar',p.id,'Aceitar corrida'):p.st=='aceito'?btn('entregar',p.id,'Marcar como entregue'):''):''));
const grupo=(sts)=>sts.map(([st,titulo])=>{const g=l.filter(p=>p.st==st);return g.length?`<h2>${titulo} (${g.length})</h2>`+g.map(um).join(''):''}).join('')||card('Nenhum chamado no momento.');
const pessoa=u=>card(`${img(u.logo,'mini')}<b>${E(u.nome)}</b> ${E(u.veiculo)}<br>${u.ender?E(u.ender)+'<br>':''}${E(u.fone)}${u.cnh?'<br>CNH '+E(u.cnh):''}${'<div class="linha">'+btn('aprovar',u.id,u.ok?'Bloquear':'Aprovar')+btn('apagarU',u.id,'Apagar')+'</div>'}`);
if($('disp'))$('disp').innerHTML=grupo([['aberto','Disponíveis agora']]);
const pessoas=t=>Object.values(users).filter(u=>u.tipo==t).sort((a,b)=>a.ok-b.ok).map(pessoa).join('')||card('Nenhum cadastro.');
if($('moto'))$('moto').innerHTML=pessoas('motoboy');
$('lista').innerHTML=T=='admin'?pessoas('loja'):grupo(T=='motoboy'?[['aceito','Em entrega'],['entregue','Entregues']]:[['aberto','Aguardando entregador'],['aceito','Em entrega'],['entregue','Entregues']])}

const acoes={
cancelar:async id=>{if(confirm('Cancelar este chamado?')){await deleteDoc(doc(db,'pedidos',id));say('Chamado cancelado.')}},
apagarP:async id=>{if(confirm('Apagar esta entrega?'))await deleteDoc(doc(db,'pedidos',id))},
apagarU:async id=>{if(confirm('Apagar o cadastro de '+users[id].nome+'?'))await deleteDoc(doc(db,'users',id))},
limpar:async()=>{if(!confirm('Apagar TODAS as entregas e recargas? Não dá pra desfazer.'))return;for(const id in ped)await deleteDoc(doc(db,'pedidos',id));for(const id in rec)await deleteDoc(doc(db,'recargas',id));say('Tudo limpo.')},
aba:i=>{aba=i;draw()},
copiar:async()=>{if(!pix)return say('Sem chave cadastrada.');await navigator.clipboard.writeText(pix);say('Chave copiada.')},
recarregar:async()=>{const v=+V('valor');if(!(v>0))return say('Digite o valor pago.');await addDoc(collection(db,'recargas'),{loja:uid,lojaNome:eu.nome,v,ok:false,q:Date.now()});$('valor').value='';say('Enviado. Aguarde a confirmação.')},
confirmar:id=>updateDoc(doc(db,'recargas',id),{ok:true}),
salvarpix:async()=>{if(!V('chave'))return say('Digite a chave.');await setDoc(doc(db,'config','pix'),{k:V('chave')});$('chave').value='';say('Pix salvo.')},
entrar:()=>entrar(auth,V('email'),V('senha')),
criar:async()=>{const u=ler();if(!u)return;const email=V('email'),senha=$('senha').value;if(senha!=$('senha2').value)return say('As senhas não são iguais.');const c=await criar(auth,email,senha);await setDoc(doc(db,'users',c.user.uid),u);await sendEmailVerification(c.user);modo='entrar';say('Conta criada! Confirme pelo link no seu e-mail.')},
modo:()=>{modo=modo=='criar'?'entrar':'criar';tela()},
esqueci:async()=>{if(!V('email'))return say('Digite seu e-mail primeiro.');await sendPasswordResetEmail(auth,V('email'));say('Se esse e-mail tiver conta, chegará um link para trocar a senha.')},
reenviar:async()=>{await sendEmailVerification(auth.currentUser);say('E-mail enviado.')},
verificado:async()=>{await auth.currentUser.reload();if(!auth.currentUser.emailVerified)return say('Ainda não confirmado. Toque no link do e-mail.');await auth.currentUser.getIdToken(true);tela()},
sair:()=>signOut(auth),
salvar:()=>{const u=ler();if(u)return setDoc(doc(db,'users',uid),u)},
chamar:async()=>{const i=+V('area'),a=areas[i];if(!a||!V('end'))return say('Preencha o endereço.');await addDoc(collection(db,'pedidos'),{loja:uid,lojaNome:eu.nome,logo:eu.logo||'',coleta:eu.ender||'',zap:eu.fone||'',end:V('end'),area:i,areaNome:a.n,p:a.p,t:a.t,st:'aberto',boy:'',boyNome:'',q:Date.now()});$('end').value='';say('Chamado enviado.')},
aceitar:async id=>{await updateDoc(doc(db,'pedidos',id),{st:'aceito',boy:uid,boyNome:eu.nome,boyFone:eu.fone});say('Corrida aceita!')},
entregar:id=>updateDoc(doc(db,'pedidos',id),{st:'entregue'}),
aprovar:id=>updateDoc(doc(db,'users',id),{ok:!users[id].ok}),
bairro:()=>{const n=V('bn'),p=+V('bp'),t=+V('bt');if(!n||!(p>0)||!(t>=0&&t<=p))return say('Confira bairro, preço e taxa.');const l=[...areas],i=l.findIndex(a=>a.n==n);l[i<0?l.length:i]={n,p,t};return setDoc(doc(db,'config','areas'),{l})}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;say('');b.disabled=true;try{await acoes[b.dataset.a](b.dataset.i)}catch(x){falha(x)}b.disabled=false});

onAuthStateChanged(auth,u=>{subs.forEach(f=>f());subs=[];vistos=new Set();inicio=Date.now();ped={};partes=[];users={};rec={};pix='';aba='';eu=null;areas=[];uid=u?.uid;say('');tela();if(!uid)return;
ouvir(doc(db,'config','areas'),d=>{areas=d.data()?.l||[];draw()});
const P=collection(db,'pedidos'),C=collection(db,'recargas');
const recargas=q=>ouvir(q,s=>{rec={};s.forEach(d=>rec[d.id]={...d.data(),id:d.id});draw()});
if(T!='motoboy')ouvir(doc(db,'config','pix'),d=>{pix=d.data()?.k||'';draw()});
if(T=='admin'){pedidos(P);recargas(C);ouvir(collection(db,'users'),s=>{users={};s.forEach(d=>users[d.id]={...d.data(),id:d.id});draw()});return}
let ligado=false;
ouvir(doc(db,'users',uid),d=>{eu=d.data();tela();if(eu?.ok&&eu.tipo==T&&!ligado){ligado=true;if(T=='loja'){pedidos(query(P,where('loja','==',uid)));recargas(query(C,where('loja','==',uid)))}else{pedidos(query(P,where('st','==','aberto')));pedidos(query(P,where('boy','==',uid)))}}})});
