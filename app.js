import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword as entrar, createUserWithEmailAndPassword as criar,
  signOut, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, updateDoc, addDoc, deleteDoc, collection,
  query, where, onSnapshot, runTransaction, writeBatch
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyAHQrGZmvalefHtJAAN8CrL8ww1vCah7jo",
  authDomain: "entregas-9c393.firebaseapp.com",
  projectId: "entregas-9c393",
  appId: "1:859920840964:web:c526f1982489b5d43a7851"
}, 'voox_' + document.body.dataset.app);

const auth = getAuth(app), db = getFirestore(app), T = document.body.dataset.app;
const $ = i => document.getElementById(i);
const V = i => $(i)?.value.trim() || '';
const say = t => { const m = $('msg'); m.textContent = t; clearTimeout(m.x); if (t) m.x = setTimeout(() => m.textContent = '', 6000); };
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const R = v => 'R$ ' + Number(v || 0).toFixed(2).replace('.', ',');
const ICO = {
  ent: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
  acertos: 'M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 100-6',
  lojas: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5',
  moto: 'M5 14a3 3 0 100 6 3 3 0 100-6M19 14a3 3 0 100 6 3 3 0 100-6M8 17h7l-3-7H8M12 10l5-1 2 8M15 5h3',
  rec: 'M3 7h16a2 2 0 012 2v10H3zM3 7l13-3v3M16 13h2',
  pre: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  novo: 'M12 3a9 9 0 100 18 9 9 0 100-18M12 8v8M8 12h8',
  disp: 'M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 8a2 2 0 100 4 2 2 0 100-4',
  perfil: 'M12 4a4 4 0 100 8 4 4 0 100-8M4 21c1-8 15-8 16 0'
};
const card = h => `<div class="c">${h}</div>`;
const btn = (a, i, t) => `<button data-a="${a}" data-i="${E(i)}">${t}</button>`;
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const gerarCodigo = () => String(Math.floor(1000 + Math.random() * 9000));

let uid, eu, areas = [], ped = {}, users = {}, subs = [], partes = [], rec = {}, acertos = {}, codigos = {}, pix = '', aba = '', filtroBoy = 'hoje';

const ERROS = {
  'auth/invalid-email': 'E-mail inválido. Confira se está completo.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Esse e-mail já tem conta. Toque em Entrar.',
  'auth/weak-password': 'A senha precisa de 6 ou mais caracteres.',
  'auth/missing-password': 'Digite a senha.',
  'permission-denied': 'Ação não permitida. Atualize a página e tente de novo.'
};
const falha = e => say(ERROS[e?.code] || 'Não deu certo (' + (e?.code || e?.message || 'erro') + ').');
const ouvir = (ref, f) => subs.push(onSnapshot(ref, f, falha));
const pedidos = q => {
  let meus = {};
  partes.push(() => meus);
  ouvir(q, s => {
    meus = {};
    s.forEach(d => meus[d.id] = { ...d.data(), id: d.id });
    ped = Object.assign({}, ...partes.map(f => f()));
    draw();
  });
};

document.head.querySelector('style').textContent = `:root{color-scheme:light}body{margin:0 auto;max-width:480px;padding:0 16px 90px;background:transparent;color:#17222e;font:14px/1.45 system-ui,sans-serif}
h1{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 -16px 16px;padding:14px 16px;background:#14213d;color:#fff;font-size:1.15rem;border-bottom:4px solid #ffc400}.h1-titulo{display:flex;align-items:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.engrenagem{flex:0 0 auto;width:38px;height:38px;margin:0;padding:0;border-radius:10px;background:rgba(255,255,255,.12);color:#ffc400;border:1px solid rgba(255,255,255,.22);font-size:1.15rem;line-height:1}.engrenagem:hover{background:rgba(255,255,255,.2)}.menu-topo{position:fixed;inset:0;z-index:20;background:rgba(11,17,32,.6);display:flex;align-items:flex-start;justify-content:center;padding:64px 16px 16px}.menu-topo[hidden]{display:none}.menu-caixa{width:100%;max-width:448px;background:#fff;color:#17222e;border-radius:14px;padding:14px;border:2px solid #14213d;box-shadow:0 12px 32px rgba(0,0,0,.35)}.menu-topo-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.menu-topo-hdr b{font-size:1rem;color:#14213d}.fechar-menu{width:auto;margin:0;padding:6px 12px;border-radius:8px;background:#eef1f5;color:#14213d}.sair-confirmar{background:#a32626 !important;color:#fff !important}h2{font-size:.95rem;margin:14px 0 4px}
input,select{font:inherit;width:100%;box-sizing:border-box;padding:11px;margin-top:10px;border:1px solid #cfd6e0;border-radius:12px;background:#fff;color:#17222e}
button{font:inherit;font-weight:700;width:100%;padding:11px;margin-top:8px;border:0;border-radius:12px;background:#ffc400;color:#14213d;cursor:pointer}button:disabled{opacity:.5}
button[data-a=sair],button[data-a=modo],button[data-a=reenviar],button[data-a=copiar],button[data-a=copiarPix],button[data-a=copiarResumo],button[data-a=filtro]{background:#fff;border:1px solid #cfd6e0}
button[data-a=sair]{margin-top:32px;color:#a32626}
nav{display:flex;margin:0 -16px 8px;position:sticky;top:0;background:#fff;z-index:2;overflow-x:auto}button[data-a=aba]{flex:1;min-width:66px;border:0;border-radius:0;margin:0;padding:12px 4px;font-size:.8rem}
.bola{display:inline-block;min-width:18px;margin-left:4px;border-radius:9px;background:#d92d20;color:#fff;font:700 .75rem/18px system-ui}.bola:empty{display:none}button[data-a=aba].on{background:#14213d;color:#fff}
label{display:block;margin-top:12px;font-size:.9rem}label input{width:auto;margin:0 6px 0 0}
.c{background:rgba(255,255,255,.94);border:1px solid #e2e7ee;border-radius:12px;padding:10px 12px;margin-top:8px}small{color:#5b6878}
.preco{font-size:1.1rem;font-weight:800;margin:2px 0}.st{display:inline-block;padding:3px 10px;border-radius:20px;font-size:.8rem;font-weight:700;background:#fff0b8}
.st.aceito{background:#d5e6ff}.st.coletado{background:#e9d5ff;color:#581c87}.st.entregue{background:#d3f2dc;color:#14532d}.st.cancelado{background:#fdecec;color:#a32626}
.cod{display:inline-block;margin-top:6px;padding:4px 10px;border-radius:8px;background:#14213d;color:#ffc400;font-weight:800;letter-spacing:2px;font-size:.95rem}
#msg{position:fixed;left:16px;right:16px;bottom:16px;max-width:448px;margin:auto;padding:14px;border-radius:12px;background:#14213d;color:#fff;z-index:10}#msg:empty{display:none}
.zap{display:block;margin-top:8px;padding:11px;border-radius:12px;background:#1f8f4e;color:#fff;font-weight:700;text-align:center;text-decoration:none}
.linha{display:flex;gap:8px;flex-wrap:wrap}.linha>button{flex:1;min-width:90px}
button[data-a=cancelar],button[data-a=apagarU],button[data-a=apagarP],button[data-a=apagarB],button[data-a=apagarA],button[data-a=limpar],button[data-a=limparLoja],button[data-a=estornarAcerto],button[data-a=estornarRec]{background:#fdecec;color:#a32626}
button[data-a=esqueci]{background:none;text-decoration:underline}
.boas{padding:12px 0 4px;text-align:center}.boas h2{font-size:1.4rem;margin:8px 0}.centro{text-align:center}
.foto{width:120px;height:120px;border-radius:50%;object-fit:cover;margin:8px auto;display:flex;align-items:center;justify-content:center;background:#eef1f5;color:#5b6878;border:3px solid #ffc400}
.mini{width:40px;height:40px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:10px}
.arq{padding:12px;border:2px dashed #cfd6e0;border-radius:12px;font-weight:700;display:block;margin-top:10px}.arq input{display:none}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.filtro.on{background:#14213d;color:#fff;border-color:#14213d}
.obs{font-size:.82rem;color:#334155;background:#f8fafc;border-left:3px solid #cbd5e1;padding:6px 8px;margin-top:6px;border-radius:4px}.lista-ped{display:flex;flex-direction:column;gap:8px;margin-top:8px}.item-ped{background:rgba(255,255,255,.96);border:1px solid #e2e7ee;border-left:5px solid #ffc400;border-radius:12px;overflow:hidden}.item-ped-resumo{width:100%;margin:0;padding:11px 12px;background:transparent;color:#17222e;border:0;border-radius:0;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;font-weight:600}.item-ped-esq{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.item-ped-txt{min-width:0;flex:1}.item-ped-titulo{display:block;font-weight:700;font-size:.95rem;color:#14213d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.item-ped-sub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;font-size:.78rem;color:#5b6878}.item-ped-dir{display:flex;align-items:center;gap:8px;flex:0 0 auto}.item-ped-valor{font-weight:800;font-size:.98rem;color:#14213d;white-space:nowrap}.item-ped-seta{font-size:.85rem;color:#5b6878}.item-ped-detalhe{padding:0 12px 12px;border-top:1px solid #eef2f6;background:#fafbfd}.item-ped .mini{width:34px;height:34px;margin-right:0;flex:0 0 auto}.item-ped .st{padding:2px 8px;font-size:.72rem}.loja-grp{margin-top:8px}.loja-grp-btn{width:100%;margin:0;padding:11px 12px;background:#fff;color:#14213d;border:1px solid #cfd6e0;border-left:5px solid #14213d;border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;font-weight:700}.loja-grp-esq{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.loja-grp-txt{min-width:0;flex:1}.loja-grp-nome{display:block;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.loja-grp-sub{display:block;font-size:.78rem;color:#5b6878;font-weight:500}.loja-grp-dir{display:flex;align-items:center;gap:8px;flex:0 0 auto;font-size:.95rem;font-weight:800}.loja-grp-corpo{padding:8px 0 4px}
/* visual v11 */
:root{--azul:#14213d;--amarelo:#ffc400;--fundo:#f3f5f8;--linha:#e1e6ee;--cinza:#5d6a7e}
html{background:var(--fundo)}
body{padding-bottom:calc(100px + env(safe-area-inset-bottom));font-size:15px;-webkit-tap-highlight-color:transparent}
h1{position:sticky;top:0;z-index:5;min-height:40px;padding:14px 18px;border-bottom:0;border-radius:0 0 20px 20px;box-shadow:0 4px 14px rgba(20,33,61,.22);font-weight:800}
h2{font-size:1.02rem;margin:22px 0 8px;color:var(--azul)}
input,select{min-height:50px;border-radius:12px;border:1.5px solid var(--linha);padding:12px 14px}
input:focus,select:focus{outline:0;border-color:var(--azul);box-shadow:0 0 0 3px rgba(255,196,0,.45)}
button{min-height:48px;border-radius:12px;box-shadow:inset 0 -3px 0 rgba(20,33,61,.18)}
button:active{transform:translateY(1px);box-shadow:none}
button:focus-visible{outline:3px solid var(--azul);outline-offset:2px}
button[data-a=sair],button[data-a=modo],button[data-a=reenviar],button[data-a=copiar],button[data-a=copiarPix],button[data-a=copiarResumo],button[data-a=filtro],button[data-a=editarB],button[data-a=cancelarSair]{background:#fff;border:1.5px solid var(--linha);box-shadow:none}
button[data-a=filtro].on{background:var(--azul);border-color:var(--azul);color:#fff}
button[data-a=cancelar],button[data-a=apagarU],button[data-a=apagarP],button[data-a=apagarB],button[data-a=apagarA],button[data-a=limpar],button[data-a=limparLoja],button[data-a=estornarAcerto],button[data-a=estornarRec]{background:transparent;border:1.5px solid #efc4c4;box-shadow:none}
.c{border:0;border-radius:16px;padding:14px 16px;margin-top:10px;background:#fff;box-shadow:0 1px 2px rgba(20,33,61,.1),0 0 0 1px var(--linha)}
.grid2 .c{font-size:.8rem;color:var(--cinza)}.grid2 .c b{display:block;margin-top:2px;font-size:1.35rem;color:var(--azul);font-variant-numeric:tabular-nums}
#saldo .c,#saldoChamada .c{background:var(--azul);color:#fff;box-shadow:none}#saldo b,#saldoChamada b{display:block;font-size:1.9rem;color:var(--amarelo)}#saldoChamada small{color:#dbe2ee}
.item-ped{border:0;border-left:6px solid var(--amarelo);border-radius:14px;box-shadow:0 1px 2px rgba(20,33,61,.1),0 0 0 1px var(--linha)}
.item-ped:has(.item-ped-sub .st.aceito){border-left-color:#3b82f6}.item-ped:has(.item-ped-sub .st.coletado){border-left-color:#8b5cf6}.item-ped:has(.item-ped-sub .st.entregue){border-left-color:#22a355}.item-ped:has(.item-ped-sub .st.cancelado){border-left-color:#d92d20}
.item-ped-resumo{box-shadow:none;padding:13px 12px}
nav{position:fixed;left:0;right:0;bottom:0;top:auto;max-width:480px;margin:0 auto;z-index:8;overflow:visible;background:#fff;border-top:1px solid var(--linha);box-shadow:0 -4px 14px rgba(20,33,61,.08);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
button[data-a=aba]{position:relative;min-width:0;min-height:54px;padding:6px 1px;font-size:.68rem;background:transparent;color:var(--cinza);box-shadow:none;border-radius:12px}
button[data-a=aba] svg{display:block;width:22px;height:22px;margin:0 auto 3px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
button[data-a=aba].on{background:var(--azul);color:var(--amarelo)}
.bola{position:absolute;top:3px;right:8%}
#msg{bottom:calc(86px + env(safe-area-inset-bottom));box-shadow:0 8px 24px rgba(0,0,0,.3)}
.boas{padding:28px 0 8px}`;

let logo = '', modo = 'entrar', menuConfigAberto = false, confirmarSaida = false, pedidosAbertos = new Set(), lojasAbertas = new Set();
auth.languageCode = 'pt-BR';
const TITULO = document.querySelector('h1').textContent;
const img = (u, c) => String(u || '').startsWith('data:image/') ? `<img class="${c}" src="${E(u)}" alt="">` : '';

document.addEventListener('change', e => {
  if (e.target.id != 'logo' || !e.target.files[0]) return;
  const i = new Image();
  i.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    const m = Math.min(i.width, i.height), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 200, 200);
    x.drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 200, 200);
    logo = c.toDataURL('image/jpeg', .8);
    if ($('previa')) $('previa').innerHTML = img(logo, 'foto');
    URL.revokeObjectURL(i.src);
  };
  i.onerror = () => say('Não consegui abrir essa imagem.');
  i.src = URL.createObjectURL(e.target.files[0]);
});

const sec2 = t => `<h2>${t}</h2>`;
const dados = () => T == 'loja'
  ? sec2('Sua loja') + '<div id="previa">' + (img(logo, 'foto') || '<div class="foto">Sua logo</div>') + '</div><label class="arq">Escolher foto da logo<input id="logo" type="file" accept="image/*"></label><input id="nome" placeholder="Nome da lanchonete ou loja"><input id="fone" type="tel" placeholder="WhatsApp com DDD"><input id="ender" placeholder="Endereço da loja (rua, número, bairro)">'
  : sec2('Seus dados') + '<input id="nome" placeholder="Nome completo"><input id="fone" type="tel" placeholder="WhatsApp com DDD"><input id="pixBoy" placeholder="Sua chave Pix para receber o acerto diário">' + sec2('Seu veículo') + '<select id="vei"><option>Moto</option><option>Bicicleta</option></select><input id="cnh" placeholder="CNH (só para moto)"><label><input type="checkbox" id="ac"> Não vou trabalhar sob efeito de álcool ou drogas e respondo pela minha condução. Se for de moto, tenho 21 anos, 2 anos de categoria A, curso de motofrete e colete.</label>';

function ler() {
  const u = { nome: V('nome'), fone: V('fone'), tipo: T, ok: false, veiculo: '', cnh: '', pix: '' };
  if (!u.nome || u.fone.replace(/\D/g, '').length < 10) { say('Preencha o nome e o WhatsApp com DDD.'); return; }
  if (T == 'loja') {
    u.logo = logo; u.ender = V('ender');
    if (!logo || !u.ender) { say('Coloque a logo e o endereço da loja.'); return; }
  } else {
    u.veiculo = V('vei'); u.cnh = u.veiculo == 'Moto' ? V('cnh') : ''; u.pix = V('pixBoy');
    if (!u.pix) { say('Informe sua chave Pix para o acerto diário.'); return; }
    if (!$('ac').checked || (u.veiculo == 'Moto' && !u.cnh)) { say('Preencha a CNH e marque a declaração.'); return; }
  }
  return u;
}

function formPerfil() {
  if (!eu) return '';
  if (T == 'loja') {
    return card(`<h2>Meu perfil</h2><input id="pNome" placeholder="Nome da loja" value="${E(eu.nome)}"><input id="pFone" type="tel" placeholder="WhatsApp com DDD" value="${E(eu.fone)}"><input id="pEnder" placeholder="Endereço da loja" value="${E(eu.ender)}">${btn('salvarPerfil', '', 'Salvar alterações')}`);
  }
  return card(`<h2>Meu perfil</h2><input id="pNome" placeholder="Nome completo" value="${E(eu.nome)}"><input id="pFone" type="tel" placeholder="WhatsApp com DDD" value="${E(eu.fone)}"><input id="pPix" placeholder="Sua chave Pix" value="${E(eu.pix)}"><select id="pVei"><option ${eu.veiculo == 'Moto' ? 'selected' : ''}>Moto</option><option ${eu.veiculo == 'Bicicleta' ? 'selected' : ''}>Bicicleta</option></select><input id="pCnh" placeholder="CNH (só para moto)" value="${E(eu.cnh)}">${btn('salvarPerfil', '', 'Salvar alterações')}`);
}

function tela() {
  const textoH1 = T == 'loja' && uid && eu?.tipo == 'loja' ? img(eu.logo, 'mini') + E(eu.nome) : E(TITULO);
  const botaoEng = uid ? `<button type="button" class="engrenagem" data-a="abrirConfig" aria-label="Configurações e sair" title="Configurações">⚙</button>` : '';
  document.querySelector('h1').innerHTML = `<span class="h1-titulo">${textoH1}</span>${botaoEng}`;
  if (!uid) {
    const antes = $('email')?.value || '', novo = modo == 'criar' && T != 'admin';
    $('v').innerHTML = novo
      ? `<div class="c">${dados()}<h2>Acesso</h2><input id="email" type="email" autocomplete="email" placeholder="E-mail"><input id="senha" type="password" placeholder="Senha (6 ou mais)"><input id="senha2" type="password" placeholder="Repita a senha"><label><input type="checkbox" id="ver">Mostrar senha</label>${btn('criar', '', 'Criar minha conta')}</div>` + btn('modo', '', '← Voltar')
      : `<div class="boas"><h2>${{ loja: 'Partner · Sua loja, entregas em um toque', motoboy: 'Rider · Faça entregas na sua cidade', admin: 'HQ · Painel do administrador' }[T]}</h2><small>Entre na sua conta</small></div><div class="c"><input id="email" type="email" autocomplete="email" placeholder="E-mail"><input id="senha" type="password" placeholder="Senha"><label><input type="checkbox" id="ver">Mostrar senha</label>${btn('entrar', '', 'Entrar')}${btn('esqueci', '', 'Esqueci minha senha')}</div>` + (T == 'admin' ? '' : btn('modo', '', 'Criar conta'));
    window.scrollTo(0, 0);
    $('email').value = antes;
    $('ver').onchange = e => document.querySelectorAll('#senha,#senha2').forEach(c => c.type = e.target.checked ? 'text' : 'password');
    return;
  }
  if (T != 'admin' && !auth.currentUser.emailVerified) {
    return $('v').innerHTML = `<div class="c centro"><h2>Confirme seu e-mail</h2><p>Enviamos um link para <b>${E(auth.currentUser.email)}</b>. Toque nele e volte aqui. Olhe também o spam.</p>${btn('verificado', '', 'Já confirmei')}${btn('reenviar', '', 'Enviar de novo')}</div>`;
  }
  const barra = l => {
    if (!l.some(a => a[0] == aba)) aba = l[0][0];
    return '<nav>' + l.map(([k, n]) => btn('aba', k, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICO[k] + '"/></svg>' + n + '<i class="bola" id="b_' + k + '"></i>')).join('') + '</nav>';
  };
  const sec = (k, h) => `<section data-s="${k}">${h}</section>`;
  if (T == 'admin') {
    $('v').innerHTML =
      barra([['ent', 'Entregas'], ['acertos', 'Acertos'], ['lojas', 'Lojas'], ['moto', 'Motoboys'], ['rec', 'Recargas'], ['pre', 'Preços']]) +
      sec('ent', '<div id="resumo"></div>' + btn('limpar', '', 'Apagar todas as entregas e recargas')) +
      sec('acertos', '<div id="acertosPainel"></div>') +
      sec('lojas', '<div id="lista"></div>') +
      sec('moto', '<div id="moto"></div>') +
      sec('rec', '<input id="chave" placeholder="Sua chave Pix">' + btn('salvarpix', '', 'Salvar Pix') + '<div id="recs"></div>') +
      sec('pre', '<div id="precos"></div><input id="bn" placeholder="Bairro"><input id="bp" type="number" step="0.01" placeholder="Valor completo da corrida (R$)"><input id="bt" type="number" step="0.01" placeholder="Sua taxa do app (R$)">' + btn('bairro', '', 'Salvar bairro')) +
      `<p><small>Seu ID: ${E(uid)}</small></p>`;
    return draw();
  }
  if (!eu) return $('v').innerHTML = '<div class="c"><h2>Complete o cadastro</h2>' + dados() + btn('salvar', '', 'Enviar cadastro') + '</div>';
  if (eu.tipo != T) return $('v').innerHTML = card('Essa conta é de outro app.');
  if (!eu.ok) return $('v').innerHTML = card('Cadastro em análise. Aguarde a aprovação.');
  $('v').innerHTML = (T == 'loja'
    ? barra([['novo', 'Chamar'], ['ent', 'Entregas'], ['rec', 'Recarga'], ['perfil', 'Perfil']]) +
      sec('novo', '<div id="saldoChamada"></div><div class="c"><input id="end" placeholder="Endereço da entrega"><select id="area"></select><input id="obsPed" placeholder="Observação (ex.: troco, apto, cliente) - opcional">' + btn('chamar', '', 'Chamar entregador') + '</div>') +
      sec('ent', '<div id="lista"></div>' + btn('limparLoja', '', 'Zerar pedidos finalizados/cancelados')) +
      sec('rec', '<div id="saldo"></div><div id="pix"></div>' + btn('copiar', '', 'Copiar chave Pix') + '<input id="valor" type="number" step="0.01" placeholder="Valor pago (R$)"><input id="obsRec" placeholder="Comprovante / ID Pix (opcional)">' + btn('recarregar', '', 'Já paguei') + '<div id="hist"></div>') +
      sec('perfil', formPerfil())
    : barra([['disp', 'Disponíveis'], ['ent', 'Minhas'], ['perfil', 'Perfil']]) +
      sec('disp', '<div id="disp"></div>') +
      sec('ent', '<div id="boyResumo"></div><div class="linha"><button class="filtro" data-a="filtro" data-i="hoje">Hoje</button><button class="filtro" data-a="filtro" data-i="7d">7 dias</button><button class="filtro" data-a="filtro" data-i="tudo">Tudo</button></div><div id="lista"></div>') +
      sec('perfil', formPerfil())
  );
  draw();
}

let som, vistos = new Set(), inicio = Date.now();
document.addEventListener('click', () => { som = som || new AudioContext(); som.resume?.(); });
function apito() {
  if (!som) return;
  [0, .25].forEach(t => {
    const o = som.createOscillator();
    o.frequency.value = 880; o.connect(som.destination);
    o.start(som.currentTime + t); o.stop(som.currentTime + t + .15);
  });
  navigator.vibrate?.(300);
}
function avisos() {
  const P = Object.values(ped), C = Object.values(rec), U = Object.values(users), abertos = P.filter(p => p.st == 'aberto');
  const pendentesBoy = P.filter(p => p.st == 'entregue' && !p.pagoBoy);
  const g = T == 'admin'
    ? { ent: abertos, acertos: pendentesBoy, lojas: U.filter(u => !u.ok && u.tipo == 'loja'), moto: U.filter(u => !u.ok && u.tipo == 'motoboy'), rec: C.filter(r => !r.ok && !r.estornada) }
    : T == 'loja' ? { ent: P.filter(p => p.st == 'aceito' || p.st == 'coletado') }
    : { disp: abertos, ent: P.filter(p => p.st == 'aceito' || p.st == 'coletado') };
  let novo = false;
  for (const k in g) {
    g[k].forEach(x => { const id = k + x.id; if (!vistos.has(id)) { vistos.add(id); novo = true; } });
    const b = $('b_' + k); if (b) b.textContent = g[k].length || '';
  }
  if (novo && Date.now() - inicio > 4000) apito();
}

const inicioHoje = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

function renderConfigModal() {
  let modal = $('menuConfig');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'menuConfig';
    modal.className = 'menu-topo';
    modal.hidden = true;
    document.body.appendChild(modal);
  }
  if (!uid || !menuConfigAberto) {
    modal.hidden = true;
    modal.innerHTML = '';
    return;
  }
  const perfilInfo = eu
    ? `<p><small><b>${E(eu.nome || TITULO)}</b>${eu.fone ? ' · ' + E(eu.fone) : ''}${eu.ender ? '<br>' + E(eu.ender) : ''}</small></p>`
    : `<p><small>${E(auth.currentUser?.email || '')}</small></p>`;
  const blocoSair = confirmarSaida
    ? `<div class="c"><p><b>Confirmar saída do app?</b><br><small>Você precisará fazer login novamente.</small></p><div class="linha">${btn('confirmarSair', '', 'Sim, sair')}${btn('cancelarSair', '', 'Cancelar')}</div></div>`
    : btn('pedirSair', '', 'Sair do app');
  const blocoPerfil = (T != 'admin' && eu && eu.tipo == T && eu.ok)
    ? btn('irPerfil', '', 'Ir para confirmação / edição do perfil')
    : '';
  modal.innerHTML = `<div class="menu-caixa" role="dialog" aria-modal="true" aria-label="Configurações"><div class="menu-topo-hdr"><b>Configurações · ${E(TITULO)}</b><button type="button" class="fechar-menu" data-a="fecharConfig">✕</button></div>${perfilInfo}${blocoPerfil}${blocoSair}</div>`;
  modal.hidden = false;
}

function draw() {
  avisos();
  renderConfigModal();
  document.querySelectorAll('[data-s]').forEach(e => e.hidden = e.dataset.s != aba);
  document.querySelectorAll('[data-a=aba]').forEach(b => b.classList.toggle('on', b.dataset.i == aba));

  const l = Object.values(ped).sort((a, b) => (b.q || 0) - (a.q || 0));
  const R2 = Object.values(rec).sort((a, b) => (b.q || 0) - (a.q || 0));
  const A2 = Object.values(acertos).sort((a, b) => (b.q || 0) - (a.q || 0));

  const saldoLoja = id => {
    const recOk = R2.filter(r => r.loja == id && r.ok && !r.estornada).reduce((n, r) => n + Number(r.v || 0), 0);
    const gasto = l.filter(p => p.loja == id && p.st != 'cancelado').reduce((n, p) => n + Number(p.p || 0), 0);
    return recOk - gasto;
  };

  const labelSt = { aberto: 'Aguardando', aceito: 'Aceito (indo retirar)', coletado: 'Coletado (em entrega)', entregue: 'Entregue', cancelado: 'Cancelado' };
  const info = p => `<span class="st ${E(p.st)}">${labelSt[p.st] || E(p.st)}</span><div class="preco">${img(p.logo, 'mini')}${R(p.p)}</div><b>${E(p.areaNome)}</b><br>${E(p.end)}${p.obs ? `<div class="obs">${E(p.obs)}</div>` : ''}<br><small>${p.coleta ? 'Retirar em: ' + E(p.coleta) + '<br>' : ''}${E(p.lojaNome)}${p.boyNome ? ' · Entregador: ' + E(p.boyNome) : ''}${p.st == 'entregue' ? ' · Acerto: ' + (p.pagoBoy ? 'Pago' : 'Pendente') : ''}</small>${(T == 'loja' || T == 'admin') && (codigos[p.id] || p.codigo) && p.st != 'entregue' && p.st != 'cancelado' ? `<br><span class="cod">Cód: ${E(codigos[p.id] || p.codigo)}</span>` : ''}`;

  const s = $('area');
  if (s) {
    const v = s.value;
    s.innerHTML = areas.map(a => `<option value="${E(a.id || slug(a.n))}">${E(a.n)}: ${R(a.p)}</option>`).join('');
    if (v && areas.some(a => (a.id || slug(a.n)) == v)) s.value = v;
  }

  if ($('precos')) {
    $('precos').innerHTML = areas.map(a => {
      const idB = a.id || slug(a.n);
      const rep = Number(a.p || 0) - Number(a.t || 0);
      return card(`<b>${E(a.n)}</b>: ${R(a.p)} · Taxa app ${R(a.t)} · Repasse ${R(rep)}<div class="linha">${btn('editarB', idB, 'Editar')}${btn('apagarB', idB, 'Excluir')}</div>`);
    }).join('') || card('Nenhum bairro cadastrado.');
  }

  if ($('resumo')) {
    const ativos = l.filter(p => p.st != 'cancelado');
    const entregues = l.filter(p => p.st == 'entregue');
    const brutoTotal = ativos.reduce((n, p) => n + Number(p.p || 0), 0);
    const taxaApp = entregues.reduce((n, p) => n + Number(p.t || 0), 0);
    const repasseTotal = entregues.reduce((n, p) => n + (Number(p.p || 0) - Number(p.t || 0)), 0);
    const pendenteBoys = entregues.filter(p => !p.pagoBoy).reduce((n, p) => n + (Number(p.p || 0) - Number(p.t || 0)), 0);
    const caixaLojas = Object.values(users).filter(u => u.tipo == 'loja').reduce((n, u) => n + saldoLoja(u.id), 0);

    const porLoja = {};
    l.forEach(p => {
      const id = p.loja || 'sem-loja';
      if (!porLoja[id]) {
        const u = users[id] || {};
        porLoja[id] = { id, nome: p.lojaNome || u.nome || 'Loja', logo: p.logo || u.logo || '', pedidos: [], bruto: 0, taxa: 0, repasse: 0, entregues: 0, ocultos: 0 };
      }
      const g = porLoja[id];
      g.pedidos.push(p);
      if (p.st != 'cancelado') g.bruto += Number(p.p || 0);
      if (p.st == 'entregue') {
        g.entregues += 1;
        g.taxa += Number(p.t || 0);
        g.repasse += Number(p.p || 0) - Number(p.t || 0);
      }
      if (p.ocultoLoja) g.ocultos += 1;
    });
    const lojasOrd = Object.values(porLoja).sort((a, b) => b.bruto - a.bruto);

    const listaPorLojaHtml = lojasOrd.length ? lojasOrd.map(g => {
      const aberta = lojasAbertas.has(g.id);
      const corpo = aberta
        ? `<div class="loja-grp-corpo">${card(`<b>Resumo da loja</b><br>Corridas válidas: <b>${R(g.bruto)}</b> · Taxa app: <b>${R(g.taxa)}</b> · Repasse boys: <b>${R(g.repasse)}</b><br><small>Entregues: ${g.entregues} · Total registros: ${g.pedidos.length}${g.ocultos ? ' · Ocultos na loja: ' + g.ocultos : ''}</small>`)}${g.pedidos.map(p => card(info(p) + (p.ocultoLoja ? '<br><small>Oculto no app da loja (salvo no HQ)</small>' : '') + btn('apagarP', p.id, 'Apagar'))).join('')}</div>`
        : '';
      return `<div class="loja-grp"><button type="button" class="loja-grp-btn" data-a="toggleLoja" data-i="${E(g.id)}" aria-expanded="${aberta ? 'true' : 'false'}"><span class="loja-grp-esq">${img(g.logo, 'mini')}<span class="loja-grp-txt"><span class="loja-grp-nome">${E(g.nome)}</span><span class="loja-grp-sub">${g.pedidos.length} pedido(s) · ${g.entregues} entregue(s)</span></span></span><span class="loja-grp-dir"><span>${R(g.bruto)}</span><span>${aberta ? '▲' : '▼'}</span></span></button>${corpo}</div>`;
    }).join('') : card('Nenhum pedido registrado.');

    $('resumo').innerHTML =
      `<div class="grid2">${card('Volume corridas<br><b>' + R(brutoTotal) + '</b>')}${card('Taxa do app<br><b>' + R(taxaApp) + '</b>')}${card('Repasse total<br><b>' + R(repasseTotal) + '</b>')}${card('A pagar (boys)<br><b>' + R(pendenteBoys) + '</b>')}${card('Entregues<br><b>' + entregues.length + '</b>')}${card('Saldo lojas<br><b>' + R(caixaLojas) + '</b>')}</div>` +
      '<h2>Listar por loja (toque para ver valores)</h2>' +
      listaPorLojaHtml;
  }

  if ($('acertosPainel')) {
    const pendentes = l.filter(p => p.st == 'entregue' && !p.pagoBoy);
    const porBoy = {};
    pendentes.forEach(p => {
      const id = p.boy || 'sem-id';
      if (!porBoy[id]) porBoy[id] = { id, nome: p.boyNome || 'Entregador', corridas: 0, total: 0, taxa: 0 };
      porBoy[id].corridas += 1;
      porBoy[id].total += Number(p.p || 0) - Number(p.t || 0);
      porBoy[id].taxa += Number(p.t || 0);
    });
    const listaPend = Object.values(porBoy).sort((a, b) => b.total - a.total);
    $('acertosPainel').innerHTML =
      '<h2>Pendentes para acerto</h2>' +
      (listaPend.length ? btn('copiarResumo', '', 'Copiar resumo do dia (WhatsApp)') : '') +
      (listaPend.length ? listaPend.map(b => {
        const u = users[b.id] || {};
        return card(`<b>${E(b.nome)}</b> · ${b.corridas} corrida(s)<br>Repasse: <b>${R(b.total)}</b> <small>(taxa app: ${R(b.taxa)})</small><br><small>Pix: ${E(u.pix || 'não informado')}</small><div class="linha">${u.pix ? btn('copiarPix', u.pix, 'Copiar Pix') : ''}${btn('acertarBoy', b.id, 'Dar baixa (acerto)')}</div>`);
      }).join('') : card('Nenhum acerto pendente.')) +
      '<h2>Histórico de acertos</h2>' +
      (A2.length ? A2.map(a => card(`<b>${E(a.boyNome)}</b> · ${a.corridas} corrida(s) ${a.estornado ? '<span class="st cancelado">Estornado</span>' : ''}<br>Pago: <b>${R(a.valor)}</b>${a.obs ? `<div class="obs">Ref: ${E(a.obs)}</div>` : ''}<br><small>${new Date(a.q).toLocaleString('pt-BR')}</small>${a.estornado ? '' : btn('estornarAcerto', a.id, 'Estornar acerto')}${btn('apagarA', a.id, 'Apagar do histórico')}`)).join('') : card('Nenhum acerto registrado ainda.'));
  }

  const rc = r => `${E(r.lojaNome)}: <b>${R(r.v)}</b> ${r.estornada ? '<span class="st cancelado">Estornada</span>' : ''}${r.obs ? `<div class="obs">Ref: ${E(r.obs)}</div>` : ''}<br><small>${new Date(r.q).toLocaleString('pt-BR')} - ${r.estornada ? 'estornada' : r.ok ? 'confirmada' : 'aguardando'}</small>`;
  if ($('saldo')) {
    const sAtual = saldoLoja(uid);
    $('saldo').innerHTML = card('Seu saldo: <b>' + R(sAtual) + '</b>');
    $('pix').innerHTML = card(pix ? 'Chave Pix: <b>' + E(pix) + '</b>' : 'Chave Pix ainda não cadastrada.');
    $('hist').innerHTML = R2.map(r => card(rc(r))).join('');
  }
  if ($('saldoChamada')) {
    const sAtual = saldoLoja(uid);
    $('saldoChamada').innerHTML = card('Saldo disponível: <b>' + R(sAtual) + '</b>' + (sAtual <= 0 ? ' · <small>Recarregue na aba Recarga para chamar.</small>' : ''));
  }
  if ($('recs')) {
    $('recs').innerHTML =
      (pix ? card('Pix atual: ' + E(pix)) : '') +
      Object.values(users).filter(u => u.tipo == 'loja').map(u => card(E(u.nome) + ' - saldo ' + R(saldoLoja(u.id)))).join('') +
      R2.map(r => card(rc(r) + (r.estornada ? '' : r.ok ? btn('estornarRec', r.id, 'Estornar recarga') : btn('confirmar', r.id, 'Confirmar (conferi no banco)')))).join('');
  }

  if (T == 'motoboy' && $('boyResumo')) {
    const minhas = l.filter(p => p.boy == uid && p.st == 'entregue');
    const pendente = minhas.filter(p => !p.pagoBoy).reduce((n, p) => n + (Number(p.p || 0) - Number(p.t || 0)), 0);
    const hoje = minhas.filter(p => (p.entregueEm || p.q || 0) >= inicioHoje()).reduce((n, p) => n + (Number(p.p || 0) - Number(p.t || 0)), 0);
    const meusAcertos = A2.filter(a => a.boy == uid && !a.estornado);
    $('boyResumo').innerHTML =
      `<div class="grid2">${card('A receber (acerto)<br><b>' + R(pendente) + '</b>')}${card('Entregue hoje<br><b>' + R(hoje) + '</b>')}</div>` +
      (meusAcertos.length ? card('<b>Últimos acertos recebidos</b><br>' + meusAcertos.slice(0, 5).map(a => `<small>${new Date(a.q).toLocaleDateString('pt-BR')}: ${R(a.valor)} (${a.corridas} corridas)</small>`).join('<br>')) : '');
    document.querySelectorAll('.filtro').forEach(b => b.classList.toggle('on', b.dataset.i == filtroBoy));
  }

  if (!$('lista')) return;
  const zap = (f, t) => {
    let n = String(f || '').replace(/\D/g, '');
    if (!n) return '';
    if (!(n.startsWith('55') && n.length > 11)) n = '55' + n;
    return `<a class="zap" target="_blank" rel="noopener" href="https://wa.me/${n}">WhatsApp ${t}</a>`;
  };
  const avisoZap = p => {
    const texto = `*Chamado de entrega*\nLoja: ${p.lojaNome}\nBairro: ${p.areaNome}\nRepasse: ${R(Number(p.p || 0) - Number(p.t || 0))}\n\nAbra o app para aceitar: ${new URL('motoboy.html', location.href).href}`;
    return `<a class="zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto)}">Avisar reservas no WhatsApp</a>`;
  };
  const extra = p => T == 'motoboy' && p.boy == uid && (p.st == 'aceito' || p.st == 'coletado') ? zap(p.zap, 'da loja')
    : T == 'loja' ? ((p.st == 'aceito' || p.st == 'coletado') ? zap(p.boyFone, 'do entregador') : p.st == 'aberto' ? avisoZap(p) + btn('cancelar', p.id, 'Cancelar chamado') : '') : '';
  const acoesBoy = p => {
    if (T != 'motoboy') return '';
    let h = `<br>Seu repasse no acerto: <b>${R(Number(p.p || 0) - Number(p.t || 0))}</b>`;
    if (p.st == 'aberto') h += btn('aceitar', p.id, 'Aceitar corrida');
    else if (p.st == 'aceito') h += btn('coletar', p.id, 'Marcar como coletado (saí para entrega)');
    else if (p.st == 'coletado') h += btn('entregar', p.id, 'Confirmar entrega (pedir código)');
    return h;
  };
  const um = p => {
    const aberto = pedidosAbertos.has(p.id);
    const acertoTxt = p.st == 'entregue' ? ` · ${p.pagoBoy ? 'Pago' : 'Pendente'}` : '';
    const subTxt = `${E(p.end || '')}${acertoTxt}`;
    const detalhe = `<div class="item-ped-detalhe">${info(p)}${extra(p)}${acoesBoy(p)}</div>`;
    return `<div class="item-ped"><button type="button" class="item-ped-resumo" data-a="togglePed" data-i="${E(p.id)}" aria-expanded="${aberto ? 'true' : 'false'}"><span class="item-ped-esq">${img(p.logo, 'mini')}<span class="item-ped-txt"><span class="item-ped-titulo">${E(p.areaNome || 'Pedido')}</span><span class="item-ped-sub"><span class="st ${E(p.st)}">${labelSt[p.st] || E(p.st)}</span><span>${subTxt}</span></span></span></span><span class="item-ped-dir"><span class="item-ped-valor">${R(p.p)}</span><span class="item-ped-seta">${aberto ? '▲' : '▼'}</span></span></button>${aberto ? detalhe : ''}</div>`;
  };

  const passaFiltro = p => {
    if (T != 'motoboy' || p.st != 'entregue' || filtroBoy == 'tudo') return true;
    const ts = p.entregueEm || p.q || 0;
    if (filtroBoy == 'hoje') return ts >= inicioHoje();
    return ts >= Date.now() - 7 * 86400000;
  };

  const grupo = sts => sts.map(([st, titulo]) => {
    const g = l.filter(p => p.st == st && passaFiltro(p) && !(T == 'loja' && p.ocultoLoja));
    return g.length ? `<h2>${titulo} (${g.length})</h2><div class="lista-ped">` + g.map(um).join('') + '</div>' : '';
  }).join('') || card('Nenhum chamado no momento.');

  const pessoa = u => card(`${img(u.logo, 'mini')}<b>${E(u.nome)}</b> ${E(u.veiculo)}<br>${u.ender ? E(u.ender) + '<br>' : ''}${E(u.fone)}${u.pix ? '<br>Pix: ' + E(u.pix) : ''}${u.cnh ? '<br>CNH ' + E(u.cnh) : ''}<div class="linha">${btn('aprovar', u.id, u.ok ? 'Bloquear' : 'Aprovar')}${btn('apagarU', u.id, 'Apagar')}</div>`);

  if ($('disp')) $('disp').innerHTML = grupo([['aberto', 'Disponíveis agora']]);
  const pessoas = t => Object.values(users).filter(u => u.tipo == t).sort((a, b) => a.ok - b.ok).map(pessoa).join('') || card('Nenhum cadastro.');
  if ($('moto')) $('moto').innerHTML = pessoas('motoboy');
  $('lista').innerHTML = T == 'admin'
    ? pessoas('loja')
    : grupo(T == 'motoboy'
      ? [['aceito', 'Indo retirar'], ['coletado', 'Em entrega'], ['entregue', 'Entregues']]
      : [['aberto', 'Aguardando entregador'], ['aceito', 'Aceito (indo retirar)'], ['coletado', 'Coletado (em entrega)'], ['entregue', 'Entregues'], ['cancelado', 'Cancelados']]);
}

const acoes = {
  filtro: i => { filtroBoy = i; draw(); },
  togglePed: id => {
    if (pedidosAbertos.has(id)) pedidosAbertos.delete(id);
    else pedidosAbertos.add(id);
    draw();
  },
  abrirConfig: () => { menuConfigAberto = !menuConfigAberto; confirmarSaida = false; draw(); },
  fecharConfig: () => { menuConfigAberto = false; confirmarSaida = false; draw(); },
  irPerfil: () => { menuConfigAberto = false; confirmarSaida = false; aba = 'perfil'; draw(); },
  pedirSair: () => { confirmarSaida = true; draw(); },
  cancelarSair: () => { confirmarSaida = false; draw(); },
  confirmarSair: async () => { menuConfigAberto = false; confirmarSaida = false; await signOut(auth); },
  salvarPerfil: async () => {
    const nome = V('pNome'), fone = V('pFone');
    if (!nome || fone.replace(/\D/g, '').length < 10) return say('Preencha nome e WhatsApp válidos.');
    if (T == 'loja') {
      const ender = V('pEnder');
      if (!ender) return say('Informe o endereço da loja.');
      await updateDoc(doc(db, 'users', uid), { nome, fone, ender });
    } else {
      const pixBoy = V('pPix'), veiculo = V('pVei'), cnh = veiculo == 'Moto' ? V('pCnh') : '';
      if (!pixBoy) return say('Informe sua chave Pix.');
      if (veiculo == 'Moto' && !cnh) return say('Informe sua CNH.');
      await updateDoc(doc(db, 'users', uid), { nome, fone, pix: pixBoy, veiculo, cnh });
    }
    say('Perfil atualizado com sucesso!');
  },
  cancelar: async id => {
    if (!confirm('Cancelar este chamado?')) return;
    await runTransaction(db, async tx => {
      const ref = doc(db, 'pedidos', id);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      if (snap.data().st != 'aberto') throw new Error('Só é possível cancelar chamados aguardando entregador.');
      tx.update(ref, { st: 'cancelado', canceladoEm: Date.now() });
    });
    say('Chamado cancelado e saldo mantido.');
  },
  apagarP: async id => { if (confirm('Apagar esta entrega?')) { await deleteDoc(doc(db, 'pedidos', id)); await deleteDoc(doc(db, 'codigos', id)); } },
  apagarU: async id => { if (confirm('Apagar o cadastro de ' + users[id].nome + '?')) await deleteDoc(doc(db, 'users', id)); },
  limpar: async () => {
    if (!confirm('Apagar TODAS as entregas e recargas? Não dá pra desfazer.')) return;
    const idsP = Object.keys(ped), idsR = Object.keys(rec);
    for (let i = 0; i < idsP.length; i += 200) {
      const b = writeBatch(db);
      idsP.slice(i, i + 200).forEach(id => { b.delete(doc(db, 'pedidos', id)); b.delete(doc(db, 'codigos', id)); });
      await b.commit();
    }
    for (let i = 0; i < idsR.length; i += 400) {
      const b = writeBatch(db);
      idsR.slice(i, i + 400).forEach(id => b.delete(doc(db, 'recargas', id)));
      await b.commit();
    }
    say('Tudo limpo.');
  },
  limparLoja: async () => {
    const alvos = Object.values(ped).filter(p => p.loja == uid && !p.ocultoLoja && (p.st == 'entregue' || p.st == 'cancelado'));
    if (!alvos.length) return say('Não há pedidos entregues ou cancelados para zerar.');
    if (!confirm(`Zerar ${alvos.length} pedido(s) da sua tela? Eles continuam salvos no painel do administrador.`)) return;
    for (let i = 0; i < alvos.length; i += 400) {
      const b = writeBatch(db);
      alvos.slice(i, i + 400).forEach(p => b.update(doc(db, 'pedidos', p.id), { ocultoLoja: true, ocultoEm: Date.now() }));
      await b.commit();
    }
    pedidosAbertos.clear();
    say('Sua tela foi zerada. Tudo continua salvo no HQ.');
  },
  toggleLoja: id => {
    if (lojasAbertas.has(id)) lojasAbertas.delete(id);
    else lojasAbertas.add(id);
    draw();
  },
  aba: i => { aba = i; draw(); },
  copiar: async () => { if (!pix) return say('Sem chave cadastrada.'); await navigator.clipboard.writeText(pix); say('Chave copiada.'); },
  copiarPix: async chave => { await navigator.clipboard.writeText(chave); say('Pix do entregador copiado.'); },
  copiarResumo: async () => {
    const pendentes = Object.values(ped).filter(p => p.st == 'entregue' && !p.pagoBoy);
    if (!pendentes.length) return say('Nenhum acerto pendente.');
    const porBoy = {};
    pendentes.forEach(p => {
      const id = p.boy || 'sem-id';
      if (!porBoy[id]) porBoy[id] = { id, nome: p.boyNome || 'Entregador', corridas: 0, total: 0, taxa: 0 };
      porBoy[id].corridas += 1;
      porBoy[id].total += Number(p.p || 0) - Number(p.t || 0);
      porBoy[id].taxa += Number(p.t || 0);
    });
    const data = new Date().toLocaleDateString('pt-BR');
    let totRep = 0, totTaxa = 0;
    const linhas = [`*FECHAMENTO DE ENTREGAS - ${data}*`, ''];
    Object.values(porBoy).sort((a, b) => b.total - a.total).forEach(b => {
      const px = users[b.id]?.pix || 'não informado';
      totRep += b.total; totTaxa += b.taxa;
      linhas.push(`• *${b.nome}*: ${b.corridas} corrida(s) | ${R(b.total)} | Pix: ${px}`);
    });
    linhas.push('', `Total a pagar: *${R(totRep)}*`, `Taxa do app: *${R(totTaxa)}*`);
    await navigator.clipboard.writeText(linhas.join('\n'));
    say('Resumo do dia copiado para colar no WhatsApp.');
  },
  recarregar: async () => {
    const v = +V('valor'), obs = V('obsRec');
    if (!(v > 0)) return say('Digite o valor pago.');
    await addDoc(collection(db, 'recargas'), { loja: uid, lojaNome: eu.nome, v, obs, ok: false, estornada: false, q: Date.now() });
    $('valor').value = ''; $('obsRec').value = ''; say('Enviado. Aguarde a confirmação.');
  },
  confirmar: id => updateDoc(doc(db, 'recargas', id), { ok: true, confirmadoEm: Date.now() }),
  estornarRec: async id => {
    if (!confirm('Estornar esta recarga? O valor será descontado do saldo da loja.')) return;
    await updateDoc(doc(db, 'recargas', id), { estornada: true, estornadaEm: Date.now() });
    say('Recarga estornada.');
  },
  salvarpix: async () => { if (!V('chave')) return say('Digite a chave.'); await setDoc(doc(db, 'config', 'pix'), { k: V('chave') }); $('chave').value = ''; say('Pix salvo.'); },
  entrar: () => entrar(auth, V('email'), V('senha')),
  criar: async () => {
    const u = ler(); if (!u) return;
    const email = V('email'), senha = $('senha').value;
    if (senha != $('senha2').value) return say('As senhas não são iguais.');
    const c = await criar(auth, email, senha);
    await setDoc(doc(db, 'users', c.user.uid), u);
    await sendEmailVerification(c.user);
    modo = 'entrar'; say('Conta criada! Confirme pelo link no seu e-mail.');
  },
  modo: () => { modo = modo == 'criar' ? 'entrar' : 'criar'; tela(); },
  esqueci: async () => { if (!V('email')) return say('Digite seu e-mail primeiro.'); await sendPasswordResetEmail(auth, V('email')); say('Se esse e-mail tiver conta, chegará um link para trocar a senha.'); },
  reenviar: async () => { await sendEmailVerification(auth.currentUser); say('E-mail enviado.'); },
  verificado: async () => {
    await auth.currentUser.reload();
    if (!auth.currentUser.emailVerified) return say('Ainda não confirmado. Toque no link do e-mail.');
    await auth.currentUser.getIdToken(true); tela();
  },
  sair: () => signOut(auth),
  salvar: () => { const u = ler(); if (u) return setDoc(doc(db, 'users', uid), u); },
  chamar: async () => {
    const areaId = V('area'), a = areas.find(x => (x.id || slug(x.n)) == areaId);
    if (!a || !V('end')) return say('Preencha o endereço e o bairro.');
    const recOk = Object.values(rec).filter(r => r.loja == uid && r.ok && !r.estornada).reduce((n, r) => n + Number(r.v || 0), 0);
    const gasto = Object.values(ped).filter(p => p.loja == uid && p.st != 'cancelado').reduce((n, p) => n + Number(p.p || 0), 0);
    if (recOk - gasto < Number(a.p || 0)) return say('Saldo insuficiente para essa corrida. Faça uma recarga.');
    const novo = doc(collection(db, 'pedidos')), lote = writeBatch(db);
    lote.set(novo, {
      loja: uid, lojaNome: eu.nome, logo: eu.logo || '', coleta: eu.ender || '', zap: eu.fone || '',
      end: V('end'), obs: V('obsPed'), areaId: a.id || slug(a.n), areaNome: a.n, p: Number(a.p), t: Number(a.t),
      st: 'aberto', boy: '', boyNome: '', boyFone: '', pagoBoy: false, q: Date.now()
    });
    lote.set(doc(db, 'codigos', novo.id), { loja: uid, codigo: gerarCodigo() });
    await lote.commit();
    $('end').value = ''; $('obsPed').value = ''; aba = 'ent'; pedidosAbertos.add(novo.id); draw();
    say('Chamado enviado. Agora avise os reservas no WhatsApp.');
  },
  aceitar: async id => {
    await runTransaction(db, async tx => {
      const ref = doc(db, 'pedidos', id);
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('Pedido não encontrado.');
      if (snap.data().st != 'aberto') throw new Error('Essa corrida já foi aceita por outro entregador.');
      tx.update(ref, { st: 'aceito', boy: uid, boyNome: eu.nome, boyFone: eu.fone, aceitoEm: Date.now() });
    });
    say('Corrida aceita! Vá até a loja retirar.');
  },
  coletar: async id => {
    await updateDoc(doc(db, 'pedidos', id), { st: 'coletado', coletadoEm: Date.now() });
    say('Pedido coletado! Em rota de entrega.');
  },
  entregar: async id => {
    const dig = prompt('Digite o código de 4 dígitos informado pela loja ou pelo cliente:');
    if (dig === null) return;
    if (!/^\d{4}$/.test(dig.trim())) return say('O código de 4 dígitos é obrigatório.');
    try {
      await updateDoc(doc(db, 'pedidos', id), { st: 'entregue', entregueEm: Date.now(), pagoBoy: false, codigoDigitado: dig.trim() });
    } catch (x) {
      if (x.code == 'permission-denied') return say('Código incorreto. Confira com a loja ou cliente.');
      throw x;
    }
    say('Entrega concluída!');
  },
  aprovar: id => updateDoc(doc(db, 'users', id), { ok: !users[id].ok }),
  editarB: id => {
    const a = areas.find(x => (x.id || slug(x.n)) == id); if (!a) return;
    $('bn').value = a.n; $('bp').value = a.p; $('bt').value = a.t;
    say('Dados carregados nos campos. Altere e toque em Salvar bairro.');
  },
  apagarB: async id => {
    if (!confirm('Excluir este bairro?')) return;
    const l = areas.filter(x => (x.id || slug(x.n)) != id);
    await setDoc(doc(db, 'config', 'areas'), { l });
    say('Bairro excluído.');
  },
  bairro: async () => {
    const n = V('bn'), p = +V('bp'), t = +V('bt');
    if (!n || !(p > 0) || !(t >= 0 && t <= p)) return say('Confira bairro, valor completo e taxa.');
    const id = slug(n), l = [...areas], i = l.findIndex(a => (a.id || slug(a.n)) == id);
    const item = { id, n, p, t };
    if (i < 0) l.push(item); else l[i] = item;
    await setDoc(doc(db, 'config', 'areas'), { l });
    $('bn').value = ''; $('bp').value = ''; $('bt').value = '';
    say('Bairro salvo.');
  },
  acertarBoy: async boyId => {
    const pendentes = Object.values(ped).filter(p => p.st == 'entregue' && !p.pagoBoy && (p.boy || 'sem-id') == boyId);
    if (!pendentes.length) return say('Nenhuma corrida pendente para esse entregador.');
    const nome = pendentes[0].boyNome || users[boyId]?.nome || 'Entregador';
    const valor = pendentes.reduce((n, p) => n + (Number(p.p || 0) - Number(p.t || 0)), 0);
    const obs = prompt(`Confirmar acerto de ${R(valor)} (${pendentes.length} corrida(s)) para ${nome}.\n\nObservação/comprovante Pix (opcional):`, '');
    if (obs === null) return;
    const batch = writeBatch(db);
    const pedIds = pendentes.map(p => p.id);
    pendentes.forEach(p => batch.update(doc(db, 'pedidos', p.id), { pagoBoy: true, acertoEm: Date.now() }));
    const acertoRef = doc(collection(db, 'acertos'));
    batch.set(acertoRef, { boy: boyId, boyNome: nome, valor, corridas: pendentes.length, pedIds, obs: obs.trim(), estornado: false, q: Date.now() });
    await batch.commit();
    say(`Acerto de ${R(valor)} registrado para ${nome}.`);
  },
  apagarA: async id => {
    const a = acertos[id];
    if (!a) return;
    const aviso = a.estornado ? '' : ' As corridas continuam como pagas e não será mais possível estornar.';
    if (!confirm(`Apagar este acerto de ${R(a.valor)} do histórico?${aviso}`)) return;
    await deleteDoc(doc(db, 'acertos', id));
    say('Acerto apagado.');
  },
  estornarAcerto: async acertoId => {
    const a = acertos[acertoId];
    if (!a || a.estornado) return;
    if (!confirm(`Estornar acerto de ${R(a.valor)} para ${a.boyNome}? As corridas voltarão a ficar pendentes.`)) return;
    const batch = writeBatch(db);
    batch.update(doc(db, 'acertos', acertoId), { estornado: true, estornadoEm: Date.now() });
    (a.pedIds || []).forEach(pid => {
      if (ped[pid]) batch.update(doc(db, 'pedidos', pid), { pagoBoy: false, acertoEm: null });
    });
    await batch.commit();
    say('Acerto estornado. As corridas voltaram para pendentes.');
  }
};

document.addEventListener('keydown', e => {
  if (e.key == 'Escape' && menuConfigAberto) { menuConfigAberto = false; confirmarSaida = false; draw(); }
});
document.addEventListener('click', async e => {
  if (e.target.id == 'menuConfig') { menuConfigAberto = false; confirmarSaida = false; draw(); return; }
  const b = e.target.closest('[data-a]');
  if (!b) return;
  say(''); b.disabled = true;
  try { await acoes[b.dataset.a]?.(b.dataset.i); } catch (x) { falha(x); }
  b.disabled = false;
});

onAuthStateChanged(auth, u => {
  subs.forEach(f => f()); subs = []; vistos = new Set(); inicio = Date.now();
  ped = {}; partes = []; pedidosAbertos = new Set(); lojasAbertas = new Set(); users = {}; rec = {}; acertos = {}; codigos = {}; pix = ''; aba = ''; eu = null; areas = [];
  menuConfigAberto = false; confirmarSaida = false; uid = u?.uid; say(''); tela();
  if (!uid) return;

  ouvir(doc(db, 'config', 'areas'), d => { areas = d.data()?.l || []; draw(); });
  const P = collection(db, 'pedidos'), C = collection(db, 'recargas'), A = collection(db, 'acertos');
  const recargas = q => ouvir(q, s => { rec = {}; s.forEach(d => rec[d.id] = { ...d.data(), id: d.id }); draw(); });
  const lerAcertos = q => ouvir(q, s => { acertos = {}; s.forEach(d => acertos[d.id] = { ...d.data(), id: d.id }); draw(); });

  if (T == 'admin') ouvir(doc(db, 'config', 'pix'), d => { pix = d.data()?.k || ''; draw(); });

  const lerCodigos = q => ouvir(q, s => { codigos = {}; s.forEach(d => codigos[d.id] = d.data().codigo); draw(); });

  if (T == 'admin') {
    lerCodigos(collection(db, 'codigos'));
    pedidos(P); recargas(C); lerAcertos(A);
    ouvir(collection(db, 'users'), s => { users = {}; s.forEach(d => users[d.id] = { ...d.data(), id: d.id }); draw(); });
    return;
  }

  let ligado = false;
  ouvir(doc(db, 'users', uid), d => {
    eu = d.data(); tela();
    if (eu?.ok && eu.tipo == T && !ligado) {
      ligado = true;
      if (T == 'loja') {
        ouvir(doc(db, 'config', 'pix'), d => { pix = d.data()?.k || ''; draw(); });
        lerCodigos(query(collection(db, 'codigos'), where('loja', '==', uid)));
        pedidos(query(P, where('loja', '==', uid)));
        recargas(query(C, where('loja', '==', uid)));
      } else {
        pedidos(query(P, where('st', '==', 'aberto')));
        pedidos(query(P, where('boy', '==', uid)));
        lerAcertos(query(A, where('boy', '==', uid)));
      }
    }
  });
});
