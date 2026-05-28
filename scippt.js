/* ══════════════════════════════════════════════════════════════════
   PAINEL MOVE — script.js (v2 — GSAP + AOS + tema duplo)
   ══════════════════════════════════════════════════════════════════

   COMO CONECTAR AO GOOGLE DRIVE (3 passos, só uma vez):
   ──────────────────────────────────────────────────────
   1. Abra drive.google.com → arraste seu arquivo .xlsx para lá
      → clique com botão direito → "Abrir com Google Planilhas"

   2. Com a planilha aberta, vá em:
      Arquivo → Compartilhar → Publicar na web
      → Aba "Analise" → "Valores separados por vírgula (.csv)" → Publicar
      → copie o link gerado

   3. Cole o link na constante ONE_SHEET_URL abaixo
   ══════════════════════════════════════════════════════════════════ */

// ── URL DA ABA PUBLICADA COMO CSV ─────────────────────────────────
const ONE_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSf77t19ypdlUawyEdN1QbYGyf8KCgJ-V40ukBhIu_GcBWducuZ8nLPR4NKPqd4-SKjPiqIRJMO8pl5/pub?gid=0&single=true&output=csv";

// ── VERSÃO ALVO ────────────────────────────────────────────────────
const TARGET_VERSION = "07.02.50";

// ── MAPEAMENTO DDD → DIRETORIA ─────────────────────────────────────
const DDD_MAP = {
  "33":"Dir MG/BA","35":"Dir MG/BA","38":"Dir MG/BA","34":"Dir MG/BA",
  "31":"Dir MG/BA","32":"Dir MG/BA","37":"Dir MG/BA","71":"Dir MG/BA",
  "73":"Dir MG/BA","74":"Dir MG/BA","75":"Dir MG/BA","77":"Dir MG/BA",
  "61":"Dir CO","62":"Dir CO","63":"Dir CO","64":"Dir CO",
  "65":"Dir CO","66":"Dir CO","67":"Dir CO","68":"Dir CO","69":"Dir CO",
  "91":"Dir NORTE","92":"Dir NORTE","93":"Dir NORTE","94":"Dir NORTE",
  "95":"Dir NORTE","96":"Dir NORTE","97":"Dir NORTE","98":"Dir NORTE",
};
const DIRS = ["Dir CO","Dir MG/BA","Dir NORTE","Outros"];
const REFRESH_MS = 5 * 60 * 1000;

// ── COLUNAS ────────────────────────────────────────────────────────
const COL = {
  ddd: 4, versao_sgv: 7, vendedor: 9, supervisor: 10, data_atualizacao: 11,
};

// ── MOCK ───────────────────────────────────────────────────────────
const MOCK_ROWS = [
  ["33","07.02.48","CLEISIANE RODRIGUES","RAONY DAMASCENO MOURA",""],
  ["33","07.02.48","HEBERT FERNANDES","ISAAC BRAGA MARCOS",""],
  ["33","07.02.48","JOAO PAULO COELHO","RAONY DAMASCENO MOURA",""],
  ["33","07.02.50","MARIA JOSE SILVA","RAONY DAMASCENO MOURA","20/05"],
  ["33","07.02.48","CARLOS ALBERTO","ISAAC BRAGA MARCOS",""],
  ["35","07.02.48","FERNANDO SOUZA","THIAGO FELIPE GONCALVES",""],
  ["35","07.02.50","ANA LUCIA FERREIRA","THIAGO FELIPE GONCALVES","21/05"],
  ["35","07.02.48","PEDRO ALVES","THIAGO FELIPE GONCALVES",""],
  ["38","07.02.48","JOSE CARLOS","THIAGO FELIPE GONCALVES",""],
  ["62","07.02.48","ROMERO SILVA","ROMERIO AGUIAR POTENCIANO",""],
  ["62","07.02.50","LUCIA MARTINS","ROMERIO AGUIAR POTENCIANO","22/05"],
  ["62","07.02.48","TIAGO COSTA","ROMERIO AGUIAR POTENCIANO",""],
  ["62","07.02.48","BRUNA MORAES","ROMERIO AGUIAR POTENCIANO",""],
  ["62","07.02.50","SERGIO NUNES","MARCOS ANTONIO GOMES","22/05"],
  ["62","07.02.48","KARINA DIAS","MARCOS ANTONIO GOMES",""],
  ["65","07.02.48","ANDERSON LIMA","MARCOS ANTONIO GOMES",""],
  ["65","07.02.50","VANESSA PINTO","MARCOS ANTONIO GOMES","23/05"],
  ["65","07.02.48","GABRIEL RAMOS","VICTOR COSTA OLIVEIRA",""],
  ["66","07.02.48","PATRICIA SOUZA","VICTOR COSTA OLIVEIRA",""],
  ["66","07.02.50","LEANDRO ROCHA","VICTOR COSTA OLIVEIRA","24/05"],
  ["69","07.02.48","ISABELA VIEIRA","VICTOR COSTA OLIVEIRA",""],
  ["91","07.02.48","MARCOS VINICIUS","JERRY ADRIANO LIMA",""],
  ["91","07.02.50","TATIANE SANTOS","JERRY ADRIANO LIMA","23/05"],
  ["94","07.02.48","RODRIGO MENDES","JERRY ADRIANO LIMA",""],
  ["94","07.02.48","SIMONE ARAUJO","VALDINEI FERREIRA DIAS",""],
  ["97","07.02.48","CLAYTON FONSECA","VALDINEI FERREIRA DIAS",""],
  ["97","07.02.50","DANIELA CAMPOS","VALDINEI FERREIRA DIAS","25/05"],
  ["74","07.02.48","WILLIAM BARBOSA","ALEXSANDER SAMPAIO",""],
  ["74","07.02.50","FLAVIA NOGUEIRA","ALEXSANDER SAMPAIO","24/05"],
  ["75","07.02.48","RENATO PEREIRA","ALEXSANDER SAMPAIO",""],
  ["77","07.02.48","CRISTINA LOPES","ALEXSANDER SAMPAIO",""],
];

// ══════════════════════════════════════════════════════════════════
// GSAP + AOS — INICIALIZAÇÃO (com guards — não trava se CDN falhar)
// ══════════════════════════════════════════════════════════════════
const HAS_GSAP = typeof gsap !== 'undefined';
const HAS_AOS  = typeof AOS  !== 'undefined';

if (HAS_GSAP && typeof ScrollTrigger !== 'undefined') {
  try { gsap.registerPlugin(ScrollTrigger); } catch(e) {}
}
if (HAS_AOS) {
  try {
    AOS.init({ duration: 560, easing: 'ease-out-cubic', once: true, offset: 50 });
  } catch(e) {}
}

// ── Timeout de segurança: esconde o loader em até 8s de qualquer forma
setTimeout(() => {
  const l = document.getElementById('loader');
  if (l) l.classList.add('off');
}, 8000);

// ══════════════════════════════════════════════════════════════════
// TEMA CLARO / ESCURO
// ══════════════════════════════════════════════════════════════════
const THEME_KEY = 'move-dash-theme';
const root = document.documentElement;
let lastData = null; // declarado aqui para que applyTheme possa acessar

function applyTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  // Se já há dados carregados, re-renderiza gráficos com cores do tema
  if (lastData) renderCharts(lastData.daily_evolution, lastData.meta);
}

document.getElementById('btnTheme').addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
});

// Restaurar tema salvo (ou padrão escuro)
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

// ══════════════════════════════════════════════════════════════════
// GSAP — ANIMAÇÃO DE ENTRADA (uma vez, após dados carregarem)
// ══════════════════════════════════════════════════════════════════
let entranceDone = false;

function runEntrance() {
  if (entranceDone) return;
  entranceDone = true;
  if (!HAS_GSAP) return;
  try {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('#topbar',   { y: -70, opacity: 0, duration: 0.65 })
      .from('#ringCard', { scale: 0.82, opacity: 0, duration: 0.90, ease: 'back.out(1.8)' }, '-=0.35')
      .from('.kpi-anim', { y: 48, opacity: 0, stagger: 0.10, duration: 0.65 }, '-=0.55');
  } catch(e) {}
}

// ══════════════════════════════════════════════════════════════════
// PARSER DE CSV
// ══════════════════════════════════════════════════════════════════
function parseCSV(text) {
  const lines = text.trim().split('\n');
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const cols = []; let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQ = !inQ; }
      else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
      else { cur += ch; }
    }
    cols.push(cur.trim());
    return cols;
  });
}

// ══════════════════════════════════════════════════════════════════
// PROCESSAMENTO DOS DADOS
// ══════════════════════════════════════════════════════════════════
function processRows(rows) {

  // ── DIAGNÓSTICO automático no console (F12) ────────────────────
  if (rows.length > 0) {
    console.group('📋 PAINEL MOVE — Diagnóstico CSV');
    console.log('Linhas lidas:', rows.length);
    console.log('Primeiras 3 linhas:');
    rows.slice(0, 3).forEach((cols, i) => {
      const obj = {}; cols.forEach((v, idx) => { obj['[' + idx + ']'] = v; });
      console.log('Linha ' + (i + 1) + ':', obj);
    });
    console.log('---');
    console.log('COL.ddd       [' + COL.ddd + '] =>', JSON.stringify(rows[0]?.[COL.ddd]), '← deve ser o DDD, ex: "62"');
    console.log('COL.versao_sgv[' + COL.versao_sgv + '] =>', JSON.stringify(rows[0]?.[COL.versao_sgv]), '← deve ser ex: "07.02.50"');
    console.log('COL.vendedor  [' + COL.vendedor + '] =>', JSON.stringify(rows[0]?.[COL.vendedor]));
    console.log('COL.supervisor[' + COL.supervisor + '] =>', JSON.stringify(rows[0]?.[COL.supervisor]));
    console.log('TARGET_VERSION:', TARGET_VERSION);
    console.groupEnd();
  }

  const terminals = rows.map(cols => ({
    ddd:              String(cols[COL.ddd]              || '').trim(),
    versao_sgv:       String(cols[COL.versao_sgv]       || '').trim(),
    vendedor:         String(cols[COL.vendedor]          || '').trim(),
    supervisor:       String(cols[COL.supervisor]        || '').trim(),
    data_atualizacao: String(cols[COL.data_atualizacao] || '').trim(),
  })).filter(t => t.ddd);

  // Aviso visual se nenhum terminal foi encontrado apesar de ter linhas
  if (terminals.length === 0 && rows.length > 0) {
    console.warn('⚠️ MOVE: nenhum terminal com DDD na coluna [' + COL.ddd + ']. Ajuste COL.ddd no script.');
    setTimeout(() => showToast('⚠️ Mapeamento de colunas errado — veja o Console (F12)', 'warn'), 600);
  }
  // Aviso se nenhum terminal está na versão alvo
  const matched = terminals.filter(t => t.versao_sgv === TARGET_VERSION).length;
  if (terminals.length > 0 && matched === 0) {
    console.warn('⚠️ MOVE: ' + terminals.length + ' terminais encontrados mas NENHUM com versão "' + TARGET_VERSION + '".');
    console.warn('Versões encontradas:', [...new Set(terminals.map(t => t.versao_sgv))]);
    setTimeout(() => showToast('⚠️ Nenhum terminal na versão alvo — veja o Console (F12)', 'warn'), 600);
  }

  const total_geral      = terminals.length;
  const total_atualizado = terminals.filter(t => t.versao_sgv === TARGET_VERSION).length;
  const total_pendente   = total_geral - total_atualizado;
  const pct_geral        = total_geral ? total_atualizado / total_geral * 100 : 0;

  // DDD stats
  const dddMap = {};
  terminals.forEach(t => {
    const ddd = t.ddd;
    if (!dddMap[ddd]) dddMap[ddd] = { ddd, diretoria: DDD_MAP[ddd] || 'Outros', total: 0, atualizado: 0 };
    dddMap[ddd].total++;
    if (t.versao_sgv === TARGET_VERSION) dddMap[ddd].atualizado++;
  });
  const ddd_stats = Object.values(dddMap).sort((a, b) => +a.ddd - +b.ddd);

  // Vendedor stats
  const vendMap = {};
  terminals.forEach(t => {
    const key = t.vendedor || 'Sem nome';
    if (!vendMap[key]) vendMap[key] = { vendedor: key, ddd: t.ddd, supervisor: t.supervisor, total: 0, atualizado: 0 };
    vendMap[key].total++;
    if (t.versao_sgv === TARGET_VERSION) vendMap[key].atualizado++;
  });
  const vendedor_stats = Object.values(vendMap)
    .map(v => ({ ...v, pendentes: v.total - v.atualizado, pct_pendente: v.total ? (v.total - v.atualizado) / v.total * 100 : 0 }))
    .filter(v => v.pendentes > 0)
    .sort((a, b) => b.pendentes - a.pendentes)
    .slice(0, 20);

  // Histórico diário
  const dateMap = {};
  terminals.forEach(t => {
    if (t.versao_sgv !== TARGET_VERSION) return;
    const key = t.data_atualizacao && t.data_atualizacao.trim() ? t.data_atualizacao.trim() : null;
    if (!key) return;
    dateMap[key] = (dateMap[key] || 0) + 1;
  });
  const daily_evolution = Object.entries(dateMap)
    .sort(([a], [b]) => {
      const [da, ma] = a.split('/').map(Number);
      const [db, mb] = b.split('/').map(Number);
      return ma !== mb ? ma - mb : da - db;
    })
    .map(([date, count]) => ({ date, count }));

  return {
    meta: { total_geral, total_atualizado, total_pendente, pct_geral, gerado_em: new Date().toLocaleString('pt-BR') },
    ddd_stats, vendedor_stats, daily_evolution,
  };
}

// ══════════════════════════════════════════════════════════════════
// BUSCA DE DADOS
// ══════════════════════════════════════════════════════════════════
async function loadData() {
  if (!ONE_SHEET_URL) {
    const rows = MOCK_ROWS.map(r => {
      const cols = new Array(12).fill('');
      cols[COL.ddd]              = r[0];
      cols[COL.versao_sgv]       = r[1];
      cols[COL.vendedor]         = r[2];
      cols[COL.supervisor]       = r[3];
      cols[COL.data_atualizacao] = r[4] || '';
      return cols;
    });
    return { ...processRows(rows), online: false };
  }

  const cacheBust = '&t=' + Date.now();
  async function tryFetch(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.text();
  }
  let text;
  try { text = await tryFetch(ONE_SHEET_URL + cacheBust); }
  catch (e1) {
    try {
      const proxy = 'https://corsproxy.io/?' + encodeURIComponent(ONE_SHEET_URL + cacheBust);
      text = await tryFetch(proxy);
    } catch (e2) {
      throw new Error('Não foi possível carregar a planilha. Verifique se a aba está publicada como CSV e se há conexão.');
    }
  }
  const rows = parseCSV(text);
  return { ...processRows(rows), online: true };
}

// ══════════════════════════════════════════════════════════════════
// UTILITÁRIOS
// ══════════════════════════════════════════════════════════════════
const fmt = n => Number(n).toLocaleString('pt-BR');

function movAvg(arr, w) {
  return arr.map((_, i) => {
    const sl = arr.slice(Math.max(0, i - w + 1), i + 1);
    return +(sl.reduce((a, b) => a + b, 0) / sl.length).toFixed(1);
  });
}

function pctColor(pct) {
  if (pct >= 80) return 'var(--green)';
  if (pct >= 50) return 'var(--amber)';
  return 'var(--red)';
}
function barClass(pct) {
  if (pct >= 80) return 'green';
  if (pct >= 50) return 'amber';
  return '';
}

function miniBar(pct) {
  const clr = pctColor(pct);
  const cls = barClass(pct);
  return `
    <div class="mini-bar-wrap">
      <div class="mini-bar-bg">
        <div class="mini-bar-fill ${cls}" style="width:${Math.min(pct, 100).toFixed(1)}%"></div>
      </div>
      <span class="mini-bar-pct" style="color:${clr}">${pct.toFixed(2)}%</span>
    </div>`;
}

// Contador animado via GSAP (com fallback se GSAP não carregar)
function animateCount(el, target, decimals = 0, suffix = '') {
  const from = parseFloat(el.dataset.value || '0') || 0;
  el.dataset.value = target;
  if (!HAS_GSAP) {
    el.textContent = decimals > 0
      ? target.toFixed(decimals) + suffix
      : Math.round(target).toLocaleString('pt-BR') + suffix;
    return;
  }
  const obj = { val: from };
  gsap.to(obj, {
    val: target, duration: 1.1, ease: 'power2.out',
    onUpdate() {
      el.textContent = decimals > 0
        ? obj.val.toFixed(decimals) + suffix
        : Math.round(obj.val).toLocaleString('pt-BR') + suffix;
    },
  });
}

// Cores dos gráficos respeitando o tema atual
function getChartColors() {
  const isLight = root.dataset.theme === 'light';
  return {
    gridC: isLight ? 'rgba(0,0,0,0.06)'           : 'rgba(255,255,255,0.04)',
    tickC: isLight ? '#9CA3AF'                     : '#64748B',
    tipBg: isLight ? '#FFFFFF'                     : '#111827',
    tipTx: isLight ? '#0F172A'                     : '#F1F5F9',
    tipBd: isLight ? 'rgba(0,0,0,0.12)'            : 'rgba(255,255,255,0.08)',
  };
}

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — Anel
// ══════════════════════════════════════════════════════════════════
function renderRing(pct) {
  const CIRC = 2 * Math.PI * 90;   // r = 90 (viewBox 220×220)
  const fill  = document.getElementById('ringFill');
  const pctEl = document.getElementById('ringPct');
  const color = pctColor(pct);

  requestAnimationFrame(() => {
    fill.style.strokeDashoffset = CIRC - (pct / 100) * CIRC;
    fill.style.stroke = color;
  });
  animateCount(pctEl, pct, 1, '%');
  pctEl.style.color = color;
}

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — KPIs
// ══════════════════════════════════════════════════════════════════
function renderKPIs(meta) {
  animateCount(document.getElementById('kTotal'),        meta.total_geral);
  animateCount(document.getElementById('kAtualizados'),  meta.total_atualizado);
  animateCount(document.getElementById('kPendentes'),    meta.total_pendente);
  animateCount(document.getElementById('heroAtualizado'), meta.total_atualizado);
  animateCount(document.getElementById('heroTotal'),      meta.total_geral);
  // Atualiza a data na topbar
  const dateEl = document.getElementById('brandDate');
  if (dateEl) dateEl.textContent = 'Atualizado em: ' + meta.gerado_em;
  renderRing(meta.pct_geral);
}

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — Projeção
// ══════════════════════════════════════════════════════════════════
function renderProjecao(meta, hist) {
  const counts   = (hist || []).map(d => d.count);
  const ativos   = counts.filter(c => c > 0).length;
  const mediaDia = ativos > 0 ? +(counts.reduce((a, b) => a + b, 0) / ativos).toFixed(1) : 0;
  const diasRest = mediaDia > 0 ? Math.ceil(meta.total_pendente / mediaDia) : null;

  let dataConc = 'Adicione histórico diário para calcular';
  if (diasRest) {
    const d = new Date(); d.setDate(d.getDate() + diasRest);
    dataConc = d.toLocaleDateString('pt-BR');
  }

  document.getElementById('projValue').textContent =
    mediaDia > 0 ? `~${diasRest} dias restantes — conclusão: ${dataConc}` : dataConc;
  document.getElementById('projRate').textContent  = mediaDia > 0 ? mediaDia + '/dia' : '—';
  document.getElementById('projSub').textContent   = mediaDia > 0 ? `Média ${mediaDia} máq/dia — conclusão: ${dataConc}` : 'Sem dados de histórico diário';
  document.getElementById('projPill').textContent  = diasRest ? dataConc : '—';

  return { mediaDia, diasRest, dataConc };
}

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — Tabela de Diretorias
// ══════════════════════════════════════════════════════════════════
const expanded = {};
DIRS.forEach(d => (expanded[d] = true));

function renderTable(dddRows) {
  const body = document.getElementById('tableBody');
  body.innerHTML = '';

  const grp = {};
  dddRows.forEach(r => {
    const d = r.diretoria || 'Outros';
    (grp[d] = grp[d] || []).push(r);
  });

  let gT = 0, gA = 0;

  DIRS.forEach(dir => {
    const list = grp[dir]; if (!list) return;
    const dT   = list.reduce((s, r) => s + r.total, 0);
    const dA   = list.reduce((s, r) => s + r.atualizado, 0);
    const dP   = dT - dA;
    const dPct = dT ? dA / dT * 100 : 0;
    gT += dT; gA += dA;

    const open = expanded[dir] !== false;
    const tr   = document.createElement('tr');
    tr.className = 'dir-row';
    tr.dataset.dir = dir;
    tr.innerHTML = `
      <td>
        <div class="dir-cell">
          <svg class="dir-chevron ${open ? 'open' : ''}" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <span class="dir-name">${dir}</span>
          <span class="ddd-count-badge">${list.length} DDDs</span>
        </div>
      </td>
      <td class="col-right c-bold c-lg">${fmt(dT)}</td>
      <td class="col-right c-bold c-lg c-green">${fmt(dA)}</td>
      <td class="col-right c-bold c-lg ${dP > 0 ? 'c-red' : 'c-green'}">${fmt(dP)}</td>
      <td class="col-right">${miniBar(dPct)}</td>`;
    tr.addEventListener('click', () => toggleDir(dir));
    body.appendChild(tr);

    list.forEach(ddd => {
      const pP   = ddd.total - ddd.atualizado;
      const pPct = ddd.total ? ddd.atualizado / ddd.total * 100 : 0;
      const dr   = document.createElement('tr');
      dr.className = 'ddd-row' + (open ? '' : ' hidden');
      dr.dataset.dir = dir;
      dr.innerHTML = `
        <td class="col-left"><span class="ddd-badge">${ddd.ddd}</span>${ddd.ddd}</td>
        <td class="col-right">${fmt(ddd.total)}</td>
        <td class="col-right ${ddd.atualizado > 0 ? 'c-green' : ''}">${fmt(ddd.atualizado)}</td>
        <td class="col-right ${pP > 0 ? 'c-red' : 'c-green'}">${fmt(pP)}</td>
        <td class="col-right">${miniBar(pPct)}</td>`;
      body.appendChild(dr);
    });
  });

  // Linha de total
  const pTot = gT ? gA / gT * 100 : 0;
  const tot  = document.createElement('tr');
  tot.className = 'total-row';
  tot.innerHTML = `
    <td class="col-left">Total Geral</td>
    <td class="col-right c-bold c-lg">${fmt(gT)}</td>
    <td class="col-right c-bold c-lg c-green">${fmt(gA)}</td>
    <td class="col-right c-bold c-lg c-red">${fmt(gT - gA)}</td>
    <td class="col-right">${miniBar(pTot)}</td>`;
  body.appendChild(tot);

  document.getElementById('tableTag').textContent =
    `${fmt(gT)} terminais · ${Object.keys(grp).length} diretorias`;
}

function toggleDir(dir) {
  expanded[dir] = !expanded[dir];
  const open = expanded[dir];
  const chv  = document.querySelector(`tr.dir-row[data-dir="${dir}"] .dir-chevron`);
  if (chv) chv.classList.toggle('open', open);
  document.querySelectorAll(`tr.ddd-row[data-dir="${dir}"]`).forEach(r => r.classList.toggle('hidden', !open));
}

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — Vendedores com filtros DDD e ordenação
// ══════════════════════════════════════════════════════════════════
let allVendedores = [];  // cache global para filtros
let allDDDStats   = [];  // todos os DDDs da planilha (para o filtro completo)

function populateDDDFilter() {
  const sel     = document.getElementById('filterDDD');
  const current = sel.value;
  // Usa TODOS os DDDs da planilha, não só os que têm vendedores pendentes
  const ddds = allDDDStats.map(d => d.ddd).sort((a, b) => +a - +b);
  sel.innerHTML = '<option value="">Todos os DDDs</option>' +
    ddds.map(d => {
      const info = allDDDStats.find(x => x.ddd === d);
      const label = info ? `${d} — ${info.diretoria} (${info.total} term.)` : d;
      return `<option value="${d}" ${d === current ? 'selected' : ''}>${label}</option>`;
    }).join('');
}

function applyVendFilters() {
  const dddFiltro  = document.getElementById('filterDDD').value;
  const sortOrder  = document.getElementById('filterSort').value;

  let lista = [...allVendedores];

  // Filtro DDD
  if (dddFiltro) lista = lista.filter(v => v.ddd === dddFiltro);

  // Ordenação
  lista.sort((a, b) => sortOrder === 'asc'
    ? a.pendentes - b.pendentes
    : b.pendentes - a.pendentes
  );

  renderVendedoresLista(lista, allVendedores);
}

function renderVendedoresLista(vend, todosVend) {
  const body = document.getElementById('vendBody');
  body.innerHTML = '';

  if (!vend || !vend.length) {
    const tr = document.createElement('tr');
    tr.className = 'empty-filter-row';
    tr.innerHTML = '<td colspan="7">Nenhum vendedor encontrado com os filtros selecionados.</td>';
    body.appendChild(tr);
    document.getElementById('filterCount').textContent = '0 vendedores';
    return;
  }

  // Referência: maior pendente DO CONJUNTO TOTAL (não filtrado) para barras proporcionais corretas
  const maxP = Math.max(...todosVend.map(v => v.pendentes), 1);

  vend.forEach((v, i) => {
    const rank    = i + 1;
    const rankCls = rank <= 3 ? `rank-${rank}` : 'rank-n';
    // Barra relativa ao máximo global → proporcional e sempre visível
    const barW = Math.min(Math.round(v.pendentes / maxP * 100), 100);
    const tr   = document.createElement('tr');
    tr.innerHTML = `
      <td class="col-left">
        <div class="rank-cell">
          <span class="rank-badge ${rankCls}">${rank}</span>
          <span class="vend-name">${v.vendedor}</span>
        </div>
      </td>
      <td class="col-left"><span class="ddd-chip">${v.ddd}</span></td>
      <td class="col-left" style="font-size:12px;color:var(--txt3)">${v.supervisor}</td>
      <td class="col-right">${fmt(v.total)}</td>
      <td class="col-right ${v.atualizado > 0 ? 'c-green' : ''}">${fmt(v.atualizado)}</td>
      <td class="col-right c-red c-bold">${fmt(v.pendentes)}</td>
      <td class="col-right">
        <div class="vend-bar-wrap">
          <div class="vend-bar-bg">
            <div class="vend-bar-fill" style="width:${barW}%"></div>
          </div>
          <span class="vend-bar-pct">${v.pct_pendente.toFixed(1)}%</span>
        </div>
      </td>`;
    body.appendChild(tr);
  });

  document.getElementById('filterCount').textContent = `${vend.length} vendedor${vend.length !== 1 ? 'es' : ''}`;
}

function renderVendedores(vend, dddStats) {
  allVendedores = vend || [];
  if (dddStats) allDDDStats = dddStats;  // guarda todos os DDDs
  document.getElementById('vendPill').textContent = `Top ${allVendedores.length} vendedores`;
  populateDDDFilter();   // usa allDDDStats completo
  applyVendFilters();
}

// Eventos dos filtros
document.getElementById('filterDDD').addEventListener('change', applyVendFilters);
document.getElementById('filterSort').addEventListener('change', applyVendFilters);
document.getElementById('btnResetFilter').addEventListener('click', () => {
  document.getElementById('filterDDD').value  = '';
  document.getElementById('filterSort').value = 'desc';
  applyVendFilters();
});

// ══════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO — Gráficos
// ══════════════════════════════════════════════════════════════════
let chartDaily = null, chartProj = null;

function showEmptyChart(canvasId, wrapperId) {
  if (canvasId === 'chartDaily' && chartDaily) { chartDaily.destroy(); chartDaily = null; }
  if (canvasId === 'chartProj'  && chartProj)  { chartProj.destroy();  chartProj  = null; }

  const canvas = document.getElementById(canvasId);
  const wrap   = document.getElementById(wrapperId);
  canvas.style.display = 'none';

  if (wrap.querySelector('.empty-chart-msg')) return;
  const msg = document.createElement('div');
  msg.className = 'empty-chart-msg';
  msg.innerHTML = `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.4">
      <path d="M3 3v18h18"/><path d="M7 16l4-4 4 4 4-4"/>
    </svg>
    <span style="font-size:12px;font-weight:600">Sem histórico diário</span>
    <span style="font-size:11px;opacity:.6;max-width:200px;line-height:1.5;text-align:center">
      Adicione a coluna <strong>data_atualizacao</strong> e preencha ao marcar um terminal como atualizado.
    </span>`;
  wrap.appendChild(msg);
}

function renderCharts(hist, meta) {
  const labels   = (hist || []).map(d => d.date);
  const counts   = (hist || []).map(d => d.count);
  const semDados = counts.length === 0;
  const cc       = getChartColors();

  // Stats do gráfico diário
  if (semDados) {
    ['statMax','statMed','statDias'].forEach(id => {
      const el = document.getElementById(id);
      el.textContent = '—'; el.style.opacity = '0.35';
    });
    document.getElementById('dailyPill').textContent = 'Sem histórico';
  } else {
    const maxDay   = Math.max(...counts, 1);
    const ativos   = counts.filter(c => c > 0).length;
    const mediaDia = ativos > 0 ? +(counts.reduce((a,b)=>a+b,0)/ativos).toFixed(1) : 0;
    document.getElementById('statMax').textContent  = maxDay;
    document.getElementById('statMed').textContent  = mediaDia;
    document.getElementById('statDias').textContent = ativos;
    document.getElementById('dailyPill').textContent = `${fmt(counts.reduce((a,b)=>a+b,0))} atualizados`;
    ['statMax','statMed','statDias'].forEach(id => document.getElementById(id).style.opacity = '1');
  }

  if (semDados) {
    showEmptyChart('chartDaily', 'wrapDaily');
    showEmptyChart('chartProj',  'wrapProj');
    return;
  }

  document.getElementById('chartDaily').style.display = '';
  document.getElementById('chartProj').style.display  = '';
  // Remove empty states anteriores
  document.querySelectorAll('.empty-chart-msg').forEach(el => el.remove());

  const mavg    = movAvg(counts, 3);
  const maxDay  = Math.max(...counts, 1);
  const ativos  = counts.filter(c => c > 0).length;
  const mediaDia = ativos > 0 ? +(counts.reduce((a,b)=>a+b,0)/ativos).toFixed(1) : 0;

  const tipOpts = {
    backgroundColor: cc.tipBg, titleColor: cc.tipTx, bodyColor: cc.tipTx,
    borderColor: cc.tipBd, borderWidth: 1, padding: 12, cornerRadius: 9,
    titleFont:{size:12,weight:'700'}, bodyFont:{size:12},
  };

  // Gráfico diário
  if (chartDaily) chartDaily.destroy();
  chartDaily = new Chart(document.getElementById('chartDaily'), {
    data: {
      labels,
      datasets: [
        {
          type: 'bar', label: 'Atualizados', data: counts,
          backgroundColor: counts.map(v => `rgba(229,62,62,${(0.35 + 0.65*(v/maxDay)).toFixed(2)})`),
          hoverBackgroundColor: '#B91C1C', borderRadius: 6, borderSkipped: false,
          categoryPercentage: 0.65, barPercentage: 0.85, order: 2,
        },
        {
          type: 'line', label: 'Média 3d', data: mavg,
          borderColor: '#F59E0B', backgroundColor: 'transparent',
          borderWidth: 2, borderDash: [5, 3], pointRadius: 0, tension: 0.4, order: 1,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, layout:{padding:{top:14}},
      interaction: {mode:'index', intersect:false},
      plugins: { legend:{display:false}, tooltip:{...tipOpts} },
      scales: {
        x: { ticks:{color:cc.tickC,font:{size:10},autoSkip:true,maxTicksLimit:12,maxRotation:40}, grid:{display:false} },
        y: { ticks:{color:cc.tickC,font:{size:10},precision:0}, grid:{color:cc.gridC}, beginAtZero:true, grace:'15%' },
      },
    },
  });

  // Gráfico acumulado + projeção
  let acc = 0;
  const realL = [], realV = [];
  hist.forEach(d => { acc += d.count; realL.push(d.date); realV.push(acc); });

  const projL = [], projV = [];
  if (mediaDia > 0 && acc < meta.total_geral) {
    const [dd, mm] = realL[realL.length-1].split('/');
    const lastDt = new Date(2025, +mm-1, +dd);
    let cur = acc, day = new Date(lastDt), st = 0;
    while (cur < meta.total_geral && st < 730) {
      day = new Date(day.getTime() + 86400000);
      cur = Math.min(cur + mediaDia, meta.total_geral);
      projL.push(day.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'}));
      projV.push(Math.round(cur)); st++;
    }
  }

  const allL     = [...realL, ...projL];
  const metaLn   = allL.map(() => meta.total_geral);
  const realFull = [...realV, ...projL.map(() => null)];
  const projFull = [...realL.map((_,i) => i===realL.length-1 ? realV[i] : null), ...projV];

  if (chartProj) chartProj.destroy();
  chartProj = new Chart(document.getElementById('chartProj'), {
    type: 'line',
    data: {
      labels: allL,
      datasets: [
        { label:'Meta', data:metaLn,
          borderColor:'rgba(229,62,62,0.3)', borderWidth:1.5, borderDash:[4,4], pointRadius:0, fill:false, tension:0 },
        { label:'Realizado', data:realFull,
          borderColor:'#22C55E', backgroundColor:'rgba(34,197,94,0.08)',
          borderWidth:2.5, pointBackgroundColor:'#22C55E', pointRadius:3, fill:true, tension:0.25, spanGaps:false },
        { label:'Projetado', data:projFull,
          borderColor:'#F59E0B', backgroundColor:'rgba(245,158,11,0.05)',
          borderWidth:2, borderDash:[6,4], pointRadius:0, fill:true, tension:0.25, spanGaps:false },
      ],
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins: {
        legend:{display:false},
        tooltip:{...tipOpts, callbacks:{
          label(ctx) {
            const v = ctx.parsed.y; if (v===null||v===undefined) return null;
            const pct = meta.total_geral ? (v/meta.total_geral*100).toFixed(1) : 0;
            if (ctx.dataset.label === 'Meta') return ` Meta: ${fmt(meta.total_geral)}`;
            return [` ${ctx.dataset.label}: ${fmt(v)}`, ` Progresso: ${pct}%`];
          },
        }},
      },
      scales: {
        x: { ticks:{color:cc.tickC,font:{size:10},autoSkip:true,maxTicksLimit:10,maxRotation:40}, grid:{display:false} },
        y: { ticks:{color:cc.tickC,font:{size:10},precision:0}, grid:{color:cc.gridC}, beginAtZero:true, max:Math.ceil(meta.total_geral*1.05) },
      },
    },
  });
}

// ══════════════════════════════════════════════════════════════════
// TOAST + STATUS
// ══════════════════════════════════════════════════════════════════
let toastTimer = null;
function showToast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
}

function setStatus(online) {
  const dot   = document.getElementById('connDot');
  const label = document.getElementById('connLabel');
  dot.classList.toggle('online', online);
  label.textContent = online ? 'Drive' : 'Local';
  label.style.color = online ? 'var(--green)' : 'var(--txt3)';
}

// ══════════════════════════════════════════════════════════════════
// ORQUESTRAÇÃO PRINCIPAL
// ══════════════════════════════════════════════════════════════════
async function refresh(manual = false) {
  const btn = document.getElementById('btnRefresh');
  btn.classList.add('loading');   // a classe loading gira o ícone via CSS
  document.getElementById('errorBox').style.display = 'none';
  try {
    const data = await loadData();
    lastData = data;
    const { meta, ddd_stats, vendedor_stats, daily_evolution, online } = data;
    renderKPIs(meta);
    renderTable(ddd_stats);
    renderProjecao(meta, daily_evolution);
    renderCharts(daily_evolution, meta);
    renderVendedores(vendedor_stats, ddd_stats);
    setStatus(online);
    if (manual) showToast(online ? 'Dados sincronizados do Drive' : 'Exibindo dados de exemplo');
  } catch (e) {
    document.getElementById('errorBox').style.display = 'block';
    document.getElementById('errorMsg').textContent   = e.message;
    if (manual) showToast('Erro ao carregar dados', 'err');
  } finally {
    document.getElementById('loader').classList.add('off');
    btn.classList.remove('loading');
    runEntrance();
  }
}

document.getElementById('btnRefresh').addEventListener('click', () => refresh(true));
setInterval(() => refresh(false), REFRESH_MS);
refresh(false);
