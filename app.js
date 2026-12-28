import{initializeApp}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import{getAuth,signInWithEmailAndPassword as entrar,createUserWithEmailAndPassword as criar,signOut,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import{getFirestore,doc,setDoc,updateDoc,addDoc,collection,query,where,onSnapshot}from"https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyAHQrGZmvalefHtJAAN8CrL8ww1vCah7jo",authDomain:"entregas-9c393.firebaseapp.com",projectId:"entregas-9c393",appId:"1:859920840964:web:c526f1982489b5d43a7851"});
const auth=getAuth(app),db=getFirestore(app),T=document.body.dataset.app;
const $=i=>document.getElementById(i),V=i=>$(i).value.trim(),say=t=>$('msg').textContent=t;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
const card=h=>`<div class="c">${h}</div>`,btn=(a,i,t)=>`<button data-a="${a}" data-i="${i}">${t}</button>`;
let uid,eu,areas=[],ped={},users={},subs=[],rec={},pix='',aba='ent';
const falha=e=>say('Não deu certo ('+(e.code||e.message)+').');
const ouvir=(ref,f)=>subs.push(onSnapshot(ref,f,falha));
const pedidos=q=>ouvir(q,s=>{s.docChanges().forEach(c=>c.type=='removed'?delete ped[c.doc.id]:ped[c.doc.id]={...c.doc.data(),id:c.doc.id});draw()});

function tela(){
if(!uid)return $('v').innerHTML=`<input id="email" type="email" placeholder="E-mail"><input id="senha" type="password" placeholder="Senha (6 ou mais)">${btn('entrar','','Entrar')}${T!='admin'?btn('criar','','Criar conta'):''}`;
if(T=='admin')return $('v').innerHTML=`<p><small>Seu ID: ${E(uid)}</small></p><h2>Entregas</h2><div id="resumo"></div><h2>Cadastros</h2><div id="lista"></div><h2>Recargas</h2><div id="recs"></div><input id="chave" placeholder="Sua chave Pix">${btn('salvarpix','','Salvar Pix')}<h2>Preços</h2><div id="precos"></div><input id="bn" placeholder="Bairro"><input id="bp" type="number" placeholder="Preço (R$)"><input id="bt" type="number" placeholder="Sua taxa (R$)">${btn('bairro','','Salvar bairro')}${btn('sair','','Sair')}`;
if(!eu){let h='<h2>Complete o cadastro</h2><input id="nome" placeholder="'+(T=='loja'?'Nome da loja':'Seu nome')+'"><input id="fone" placeholder="WhatsApp">';
if(T=='motoboy')h+='<select id="vei"><option>Moto</option><option>Bicicleta</option></select><input id="cnh" placeholder="CNH (só para moto)"><label><input type="checkbox" id="ac"> Não vou trabalhar sob efeito de álcool ou drogas e respondo pela minha condução. Se for de moto, tenho 21 anos, 2 anos de categoria A, curso de motofrete e colete.</label>';
return $('v').innerHTML=h+btn('salvar','','Enviar')+btn('sair','','Sair')}
if(eu.tipo!=T)return $('v').innerHTML=card('Essa conta é de outro app.')+btn('sair','','Sair');
if(!eu.ok)return $('v').innerHTML=card('Cadastro em análise. Aguarde a aprovação.')+btn('sair','','Sair');
$('v').innerHTML=(T=='loja'?btn('aba','ent','Entregas')+btn('aba','rec','Recarga')+'<div id="rec"><div id="saldo"></div><h2>Recarga por Pix</h2><div id="pix"></div>'+btn('copiar','','Copiar chave Pix')+'<input id="valor" type="number" placeholder="Valor pago (R$)">'+btn('recarregar','','Já paguei')+'<div id="hist"></div></div>':'')+'<div id="ent">'+(T=='loja'?'<h2>Chamar entregador</h2><input id="end" placeholder="Endereço da entrega"><select id="area"></select>'+btn('chamar','','Chamar'):'')+'<h2>Entregas</h2><div id="lista"></div></div>'+btn('sair','','Sair');
draw()}

function draw(){
const l=Object.values(ped).sort((a,b)=>b.q-a.q);
const info=p=>`<b>${E(p.areaNome)}</b> ${R(p.p)}<br>${E(p.lojaNome)}: ${E(p.end)}<br><small>${E(p.st)} ${E(p.boyNome)}</small>`;
const s=$('area');if(s){const v=s.value;s.innerHTML=areas.map((a,i)=>`<option value="${i}">${E(a.n)}: ${R(a.p)}</option>`).join('');if(v)s.value=v}
if($('precos'))$('precos').innerHTML=areas.map(a=>card(`${E(a.n)}: ${R(a.p)} (sua taxa ${R(a.t)})`)).join('');
if($('resumo'))$('resumo').innerHTML=card('Sua receita: <b>'+R(l.filter(p=>p.st=='entregue').reduce((n,p)=>n+p.t,0))+'</b>')+l.map(p=>card(info(p))).join('');
const R2=Object.values(rec).sort((a,b)=>b.q-a.q);
const saldo=id=>R2.filter(r=>r.loja==id&&r.ok).reduce((n,r)=>n+r.v,0)-l.filter(p=>p.loja==id).reduce((n,p)=>n+p.t,0);
const rc=r=>`${E(r.lojaNome)}: <b>${R(r.v)}</b><br><small>${new Date(r.q).toLocaleString('pt-BR')} - ${r.ok?'confirmada':'aguardando'}</small>`;
if($('rec')){$('rec').hidden=aba!='rec';$('ent').hidden=aba!='ent';$('saldo').innerHTML=card('Seu saldo: <b>'+R(saldo(uid))+'</b>');$('pix').innerHTML=card(pix?'Chave Pix: <b>'+E(pix)+'</b>':'Chave Pix ainda não cadastrada.');$('hist').innerHTML=R2.map(r=>card(rc(r))).join('')}
if($('recs'))$('recs').innerHTML=(pix?card('Pix atual: '+E(pix)):'')+Object.values(users).filter(u=>u.tipo=='loja').map(u=>card(E(u.nome)+' - saldo '+R(saldo(u.id)))).join('')+R2.map(r=>card(rc(r)+(r.ok?'':btn('confirmar',r.id,'Confirmar (conferi no banco)')))).join('');
if(!$('lista'))return;
$('lista').innerHTML=(T=='admin'?Object.values(users).map(u=>card(`<b>${E(u.nome)}</b> (${E(u.tipo)} ${E(u.veiculo)})<br>${E(u.fone)} ${u.cnh?'CNH '+E(u.cnh):''}${btn('aprovar',u.id,u.ok?'Bloquear':'Aprovar')}`)):l.map(p=>card(info(p)+(T=='motoboy'?`<br>Você recebe ${R(p.p-p.t)}`+(p.st=='aberto'?btn('aceitar',p.id,'Aceitar'):p.st=='aceito'?btn('entregar',p.id,'Entregue'):''):'')))).join('')||card('Nada por aqui ainda.')}

const acoes={
aba:i=>{aba=i;draw()},
copiar:async()=>{if(!pix)return say('Sem chave cadastrada.');await navigator.clipboard.writeText(pix);say('Chave copiada.')},
recarregar:async()=>{const v=+V('valor');if(!(v>0))return say('Digite o valor pago.');await addDoc(collection(db,'recargas'),{loja:uid,lojaNome:eu.nome,v,ok:false,q:Date.now()});$('valor').value='';say('Enviado. Aguarde a confirmação.')},
confirmar:id=>updateDoc(doc(db,'recargas',id),{ok:true}),
salvarpix:async()=>{if(!V('chave'))return say('Digite a chave.');await setDoc(doc(db,'config','pix'),{k:V('chave')});$('chave').value='';say('Pix salvo.')},
entrar:()=>entrar(auth,V('email'),V('senha')),
criar:()=>criar(auth,V('email'),V('senha')),
sair:()=>signOut(auth),
salvar:()=>{const u={nome:V('nome'),fone:V('fone'),tipo:T,ok:false,veiculo:'',cnh:''};if(T=='motoboy'){u.veiculo=V('vei');u.cnh=u.veiculo=='Moto'?V('cnh'):'';if(!$('ac').checked||(u.veiculo=='Moto'&&!u.cnh))return say('Preencha a CNH e marque a declaração.')}if(!u.nome||!u.fone)return say('Preencha nome e WhatsApp.');return setDoc(doc(db,'users',uid),u)},
chamar:async()=>{const i=+V('area'),a=areas[i];if(!a||!V('end'))return say('Preencha o endereço.');await addDoc(collection(db,'pedidos'),{loja:uid,lojaNome:eu.nome,end:V('end'),area:i,areaNome:a.n,p:a.p,t:a.t,st:'aberto',boy:'',boyNome:'',q:Date.now()});$('end').value='';say('Chamado enviado.')},
aceitar:id=>updateDoc(doc(db,'pedidos',id),{st:'aceito',boy:uid,boyNome:eu.nome}),
entregar:id=>updateDoc(doc(db,'pedidos',id),{st:'entregue'}),
aprovar:id=>updateDoc(doc(db,'users',id),{ok:!users[id].ok}),
bairro:()=>{const n=V('bn'),p=+V('bp'),t=+V('bt');if(!n||!(p>0)||!(t>=0&&t<=p))return say('Confira bairro, preço e taxa.');const l=[...areas],i=l.findIndex(a=>a.n==n);l[i<0?l.length:i]={n,p,t};return setDoc(doc(db,'config','areas'),{l})}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;say('');try{await acoes[b.dataset.a](b.dataset.i)}catch(x){falha(x)}});

onAuthStateChanged(auth,u=>{subs.forEach(f=>f());subs=[];ped={};users={};rec={};pix='';aba='ent';eu=null;areas=[];uid=u?.uid;say('');tela();if(!uid)return;
ouvir(doc(db,'config','areas'),d=>{areas=d.data()?.l||[];draw()});
const P=collection(db,'pedidos'),C=collection(db,'recargas');
const recargas=q=>ouvir(q,s=>{s.forEach(d=>rec[d.id]={...d.data(),id:d.id});draw()});
if(T!='motoboy')ouvir(doc(db,'config','pix'),d=>{pix=d.data()?.k||'';draw()});
if(T=='admin'){pedidos(P);recargas(C);ouvir(collection(db,'users'),s=>{users={};s.forEach(d=>users[d.id]={...d.data(),id:d.id});draw()});return}
let ligado=false;
ouvir(doc(db,'users',uid),d=>{eu=d.data();tela();if(eu?.ok&&eu.tipo==T&&!ligado){ligado=true;if(T=='loja'){pedidos(query(P,where('loja','==',uid)));recargas(query(C,where('loja','==',uid)))}else{pedidos(query(P,where('st','==','aberto')));pedidos(query(P,where('boy','==',uid)))}}})});
