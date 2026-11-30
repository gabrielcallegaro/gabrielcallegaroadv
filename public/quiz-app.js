/* ===================== CONFIGURAÇÃO ===================== */
const CONFIG = {
  escritorio: "Gabriel Callegaro Advocacia",
  rodape: "Gabriel Callegaro de Souza · OAB/RS 142.158",
  whatsapp: "5551993049947", // número que recebe os leads (DDI + DDD + número)
  mensagemWhats: "Olá, quero ver o cálculo da minha rescisão.",
  calculadora: "/calculadora-callegaro.html", // calculadora completa usada para o PDF de cada lead
  webhook:
    "https://script.google.com/macros/s/AKfycbyDDkdRwtzc_psOQ8QXmFsVCdBOuEC2bEKK_DTCjeNftak4w3W341wmP62pIGk64g35LQ/exec", // CRM no Google Planilhas (a senha do CRM fica só no script)
};
/* ======================================================== */

const $ = (id) => document.getElementById(id);
const hoje = new Date();
const ISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const R$ = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const R$c = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dtBR = (s) => (s ? s.split("-").reverse().join("/") : "");
const norm = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
const UTM = (() => {
  const p = new URLSearchParams(location.search),
    o = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "gclid", "fbclid"].forEach((k) => {
    if (p.get(k)) o[k] = p.get(k);
  });
  return o;
})();

/* Possíveis adicionais pela função: basta a mínima chance */
const ADIC = [
  {
    re: /vigilant|seguranca|vigia|porteiro armado|escolta|transporte de valores/,
    tipo: "peric",
    pct: 0.3,
    txt: "periculosidade (segurança patrimonial)",
  },
  { re: /eletric|linha viva|subestac/, tipo: "peric", pct: 0.3, txt: "periculosidade (energia elétrica)" },
  {
    re: /frentista|posto de combust|abastec|inflamav|combustiv|gas glp|botijao/,
    tipo: "peric",
    pct: 0.3,
    txt: "periculosidade (inflamáveis)",
  },
  {
    re: /motoboy|motofrete|moto ?taxi|entregador de moto|motociclist/,
    tipo: "peric",
    pct: 0.3,
    txt: "periculosidade (motocicleta)",
  },
  { re: /bombeiro|brigadist|explosiv/, tipo: "peric", pct: 0.3, txt: "periculosidade" },
  {
    re: /gari|coleta de lixo|coletor|lixo|esgoto|limpeza urbana|varri/,
    tipo: "insal",
    pct: 0.4,
    txt: "insalubridade em grau máximo (lixo urbano/esgoto)",
  },
  {
    re: /limpeza|faxin|zelador|servicos gerais|\basg\b|higieniz|camareir|copeir/,
    tipo: "insal",
    pct: 0.4,
    txt: "insalubridade (limpeza de banheiros de uso coletivo)",
  },
  {
    re: /enferm|hospital|cuidador|laborator|clinica|socorrista|maqueiro|dentista|auxiliar de saude|agente de saude|necrop|funerar/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (agentes biológicos)",
  },
  {
    re: /servente|pedreiro|obra|construc|armador|carpinteiro|azulej|gesseiro|mestre de obra|betoneir|calceteir/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (cimento, poeira, ruído)",
  },
  {
    re: /pintor|soldador|solda|caldeir|serralh|metalurg|fundic|torneiro|funilei/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (químicos, fumos, ruído)",
  },
  {
    re: /mecanic|borracheir|lubrific|lavador de carro|lava.?jato|retific/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (óleos e graxas)",
  },
  {
    re: /acougu|frigorif|camara fria|frios|congelad|abatedor|desossa/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (frio)",
  },
  {
    re: /cozinh|chapeir|padeir|confeiteir|forneir|churrasqueir|pizzaiol|lavanderi|passadeir/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (calor)",
  },
  {
    re: /agricult|rural|lavour|aplicador|agrotox|tratorist|granj|aviari|ordenh|peao/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (agrotóxicos, animais ou intempéries)",
  },
  {
    re: /operador de maquina|producao|industria|marcen|serrador|grafica|impressor|britad|pedreira|mineir|costureir/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (ruído ou poeira)",
  },
  {
    re: /motorista de caminhao|carreteir|operador de empilhadeira|tratorista|retroescav/,
    tipo: "insal",
    pct: 0.2,
    txt: "insalubridade (vibração ou ruído)",
  },
];
function adicionalDaFuncao(f) {
  const t = norm(f);
  if (t.length < 3) return null;
  let melhor = null;
  for (const a of ADIC)
    if (a.re.test(t)) {
      if (!melhor || score(a) > score(melhor)) melhor = a;
    }
  return melhor;
  function score(a) {
    return a.tipo === "peric" ? a.pct * 2.2 : a.pct;
  } // periculosidade (30% do salário) costuma valer mais
}

/* ---------- Estado do quiz ---------- */
const S = {
  nome: "",
  carteira: "",
  admissao: "",
  saida: "",
  aindaTrabalha: false,
  motivo: "",
  funcao: "",
  salario: "",
  h: { e1: "08:00", s1: "12:00", e2: "13:00", s2: "17:00", sab: false, se: "08:00", ss: "12:00" },
  feriasVencidas: "",
  recebeu: "",
  whats: "",
  email: "",
  consent: false,
};
const PASSOS = [
  "inicio",
  "carteira",
  "datas",
  "motivo",
  "funcao",
  "salario",
  "horario",
  "ferias",
  "recebeu",
  "contato",
  "calculando",
  "resultado",
];
let passo = 0;

function tela(html) {
  $("tela").innerHTML = `<section class="step">${html}</section>`;
}
function progresso() {
  const total = PASSOS.indexOf("contato");
  $("prog").style.width = Math.min(100, (passo / total) * 100) + "%";
  $("voltar").hidden = passo === 0 || passo >= PASSOS.indexOf("calculando");
}
function ir(n) {
  passo = n;
  progresso();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function prox() {
  ir(passo + 1);
}
$("voltar").onclick = () => {
  if (passo > 0) ir(passo - 1);
};
const primeiro = () => S.nome.trim().split(/\s+/)[0] || "";

function opcoes(campo, itens, auto = true) {
  return `<div class="opts">${itens.map(([v, ic, t, sm]) => `<button type="button" class="opt" data-c="${campo}" data-v="${v}" aria-pressed="${S[campo] === v}"><span class="ic">${ic}</span><span>${t}${sm ? `<small>${sm}</small>` : ""}</span></button>`).join("")}</div>`;
}
function ligarOpcoes(cb) {
  document.querySelectorAll(".opt").forEach(
    (b) =>
      (b.onclick = () => {
        S[b.dataset.c] = b.dataset.v;
        document
          .querySelectorAll(`.opt[data-c="${b.dataset.c}"]`)
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        setTimeout(() => (cb ? cb(b.dataset.v) : prox()), 220);
      }),
  );
}

function render() {
  const p = PASSOS[passo];
  if (p === "inicio") {
    tela(`<div class="kicker">Calculadora gratuita</div>
      <h1>Descubra em 1 minuto quanto você tem a receber da sua rescisão</h1>
      <p class="sub">Responda algumas perguntas rápidas e veja uma estimativa do que a lei garante, inclusive valores que muita gente nem sabe que tem direito.</p>
      <div class="card">
        <label class="field"><span>Como você se chama?</span><input class="in" id="nome" autocomplete="given-name" placeholder="Seu primeiro nome" value="${esc(S.nome)}"></label>
        <button class="cta" id="ok" type="button">Começar meu cálculo →</button>
      </div>
      <div class="trust"><span>Gratuito</span><span>Leva 1 minuto</span><span>Sem custo para entrar com o processo</span></div>`);
    const i = $("nome"),
      b = $("ok");
    const v = () => (b.disabled = i.value.trim().length < 2);
    v();
    i.oninput = v;
    i.onkeydown = (e) => {
      if (e.key === "Enter" && !b.disabled) b.click();
    };
    b.onclick = () => {
      S.nome = i.value.trim();
      prox();
    };
    setTimeout(() => i.focus(), 300);
  } else if (p === "carteira") {
    tela(`<div class="kicker">Passo 1</div><h2>Prazer, ${esc(primeiro())}! Você tinha carteira assinada?</h2><p class="sub">Trabalho sem carteira também gera direitos: FGTS, férias, 13º e mais.</p>
      ${opcoes("carteira", [
        ["sim", "📘", "Sim, tinha carteira assinada"],
        ["nao", "🤝", "Não, trabalhava sem carteira", "Informal, diarista, “por fora”"],
        ["parte", "📝", "Só uma parte do tempo", "Foi registrado depois de começar"],
      ])}`);
    ligarOpcoes();
  } else if (p === "datas") {
    tela(`<div class="kicker">Passo 2</div><h2>Quando você trabalhou lá?</h2><p class="sub">Se não lembrar o dia exato, coloque uma data aproximada.</p>
      <div class="card">
        <label class="field"><span>Data de entrada</span><input class="in" type="date" id="adm" max="${ISO(hoje)}" value="${S.admissao}"></label>
        <label class="field" id="fSaida"><span>Data de saída</span><input class="in" type="date" id="sai" max="${ISO(new Date(hoje.getTime() + 90 * 864e5))}" value="${S.saida}"></label>
        <label class="consent"><input type="checkbox" id="ainda" ${S.aindaTrabalha ? "checked" : ""}> Ainda trabalho lá</label>
        <button class="cta" id="ok" type="button">Continuar →</button>
      </div>`);
    const a = $("adm"),
      s = $("sai"),
      c = $("ainda"),
      b = $("ok");
    const v = () => {
      $("fSaida").hidden = c.checked;
      b.disabled = !a.value || (!c.checked && (!s.value || s.value < a.value));
    };
    v();
    a.oninput = s.oninput = c.onchange = v;
    b.onclick = () => {
      S.admissao = a.value;
      S.aindaTrabalha = c.checked;
      S.saida = c.checked ? ISO(hoje) : s.value;
      if (c.checked) S.motivo = "ainda";
      ir(c.checked ? passo + 2 : passo + 1);
    };
  } else if (p === "motivo") {
    tela(`<div class="kicker">Passo 3</div><h2>Como foi a sua saída?</h2><p class="sub">Isso muda bastante o valor final.</p>
      ${opcoes("motivo", [
        ["semJusta", "📤", "Fui demitido(a) sem justa causa"],
        ["pedido", "✋", "Pedi demissão"],
        ["justa", "⚠️", "Fui demitido(a) por justa causa", "Às vezes dá para reverter"],
        ["acordo", "🤝", "Fizemos um acordo"],
        ["indireta", "🚪", "Saí por culpa da empresa", "Atraso de salário, FGTS não depositado, assédio"],
      ])}`);
    ligarOpcoes();
  } else if (p === "funcao") {
    const a = adicionalDaFuncao(S.funcao);
    tela(`<div class="kicker">Passo 4</div><h2>Qual era a sua função?</h2><p class="sub">Algumas funções dão direito a adicionais de até 40% que muitas empresas não pagam.</p>
      <div class="card">
        <label class="field"><span>Função ou cargo</span><input class="in" id="fun" placeholder="Ex.: servente de obras, vigilante, faxineira" value="${esc(S.funcao)}" autocomplete="organization-title"></label>
        <div id="detect">${chipAdic(a)}</div>
        <button class="cta" id="ok" type="button">Continuar →</button>
      </div>`);
    const i = $("fun"),
      b = $("ok");
    const v = () => {
      b.disabled = i.value.trim().length < 3;
      $("detect").innerHTML = chipAdic(adicionalDaFuncao(i.value));
    };
    v();
    i.oninput = v;
    i.onkeydown = (e) => {
      if (e.key === "Enter" && !b.disabled) b.click();
    };
    b.onclick = () => {
      S.funcao = i.value.trim();
      prox();
    };
    setTimeout(() => i.focus(), 300);
  } else if (p === "salario") {
    tela(`<div class="kicker">Passo 5</div><h2>Qual era o seu salário por mês?</h2><p class="sub">O valor bruto da carteira ou o que você recebia por mês.</p>
      <div class="card">
        <label class="field"><span>Salário mensal</span><span class="money"><input class="in" id="sal" inputmode="decimal" placeholder="0,00" value="${esc(S.salario)}"></span><small>Se recebia por dia, multiplique a diária por 30.</small></label>
        <button class="cta" id="ok" type="button">Continuar →</button>
      </div>`);
    const i = $("sal"),
      b = $("ok");
    const v = () => {
      b.disabled = !(numBR(i.value) >= 300);
    };
    v();
    i.oninput = () => {
      let d = i.value.replace(/\D/g, "");
      i.value = d ? (Number(d) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "";
      v();
    };
    i.onkeydown = (e) => {
      if (e.key === "Enter" && !b.disabled) b.click();
    };
    b.onclick = () => {
      S.salario = i.value;
      prox();
    };
    setTimeout(() => i.focus(), 300);
  } else if (p === "horario") {
    const H = S.h;
    tela(`<div class="kicker">Passo 6</div><h2>Qual era o seu horário de trabalho?</h2><p class="sub">Já deixamos o horário comercial preenchido. Ajuste se era diferente.</p>
      <div class="card">
        <div class="sched">
          <label></label><label>Entrada</label><label>Saída</label>
          <label>Manhã</label><input class="in" type="time" id="e1" value="${H.e1}"><input class="in" type="time" id="s1" value="${H.s1}">
          <label>Tarde</label><input class="in" type="time" id="e2" value="${H.e2}"><input class="in" type="time" id="s2" value="${H.s2}">
        </div>
        <div class="switch"><span>Trabalhava aos sábados?</span><input type="checkbox" id="sab" ${H.sab ? "checked" : ""} aria-label="Trabalhava aos sábados"></div>
        <div class="sched" id="sabH" ${H.sab ? "" : "hidden"}>
          <label>Sábado</label><input class="in" type="time" id="se" value="${H.se}"><input class="in" type="time" id="ss" value="${H.ss}">
        </div>
        <p class="sumh" id="resumoH"></p>
        <button class="cta" id="ok" type="button">Continuar →</button>
      </div>`);
    const ids = ["e1", "s1", "e2", "s2", "se", "ss"];
    const upd = () => {
      ids.forEach((k) => (H[k] = $(k).value));
      H.sab = $("sab").checked;
      $("sabH").hidden = !H.sab;
      const j = jornada();
      $("resumoH").innerHTML =
        `${fmtH(j.semana)} por semana${j.heSemana > 0.01 ? ` · <b style="color:var(--brand)">${fmtH(j.heSemana)} extras por semana</b>` : ""}${j.intervaloCurto ? " · intervalo menor que 1 h" : ""}`;
    };
    ids.forEach((k) => ($(k).oninput = upd));
    $("sab").onchange = upd;
    upd();
    $("ok").onclick = prox;
  } else if (p === "ferias") {
    tela(`<div class="kicker">Passo 7</div><h2>Ficou alguma férias sem tirar?</h2><p class="sub">Férias vencidas são pagas com 1/3 a mais, e às vezes em dobro.</p>
      ${opcoes("feriasVencidas", [
        ["sim", "🏖️", "Sim, tinha férias vencidas"],
        ["nao", "✅", "Não, tirei todas"],
        ["naosei", "🤔", "Não sei"],
      ])}`);
    ligarOpcoes();
  } else if (p === "recebeu") {
    if (S.aindaTrabalha) {
      S.recebeu = "ainda";
      ir(passo + 1);
      return;
    }
    tela(`<div class="kicker">Última pergunta</div><h2>Você já recebeu a sua rescisão?</h2><p class="sub">A empresa tem 10 dias para pagar. Depois disso, deve uma multa de 1 salário.</p>
      ${opcoes("recebeu", [
        ["nao", "⏳", "Não recebi nada"],
        ["parte", "🧾", "Recebi só uma parte"],
        ["sim", "💵", "Recebi tudo", "Ainda pode haver diferenças"],
      ])}`);
    ligarOpcoes();
  } else if (p === "contato") {
    tela(`<div class="kicker">Seu cálculo está pronto ✓</div><h2>${esc(primeiro())}, para onde enviamos o seu resultado?</h2><p class="sub">Informe seu WhatsApp e e-mail para liberar a estimativa completa.</p>
      <div class="card">
        <label class="field"><span>WhatsApp</span><input class="in" id="wpp" inputmode="tel" autocomplete="tel" placeholder="(51) 99999-9999" value="${esc(S.whats)}"></label>
        <label class="field"><span>E-mail</span><input class="in" id="mail" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" value="${esc(S.email)}"></label>
        <label class="consent"><input type="checkbox" id="lgpd" ${S.consent ? "checked" : ""}><span>Autorizo o uso dos meus dados para receber o cálculo e o contato do escritório, conforme a LGPD.</span></label>
        <button class="cta" id="ok" type="button">Ver meu cálculo →</button>
      </div>
      <div class="trust"><span>Seus dados ficam protegidos</span><span>Não enviamos spam</span></div>`);
    const w = $("wpp"),
      m = $("mail"),
      c = $("lgpd"),
      b = $("ok");
    const okW = () => {
      const d = w.value.replace(/\D/g, "");
      return d.length === 10 || d.length === 11;
    };
    const okM = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim());
    const v = () => {
      b.disabled = !(okW() && okM() && c.checked);
    };
    v();
    w.oninput = () => {
      const d = w.value.replace(/\D/g, "").slice(0, 11);
      w.value =
        d.length > 10
          ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
          : d.length > 6
            ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
            : d.length > 2
              ? `(${d.slice(0, 2)}) ${d.slice(2)}`
              : d;
      v();
    };
    m.oninput = c.onchange = v;
    b.onclick = () => {
      S.whats = w.value;
      S.email = m.value.trim();
      S.consent = true;
      prox();
    };
  } else if (p === "calculando") {
    tela(`<div class="loader"><div class="spin"></div><h2>Calculando seus direitos…</h2>
      <ul class="checks" id="ck"><li>Verbas da rescisão</li><li>FGTS e multa de 40%</li><li>Horas extras</li><li>Adicionais da sua função</li><li>Prazo para cobrar</li></ul></div>`);
    const li = [...document.querySelectorAll("#ck li")];
    li.forEach((x, i) => setTimeout(() => x.classList.add("on"), 350 + i * 420));
    const res = calcularTudo();
    salvarLead(res);
    setTimeout(
      () => {
        S._res = res;
        prox();
      },
      350 + li.length * 420 + 400,
    );
  } else if (p === "resultado") {
    const r = S._res;
    const itens = r.itens.filter((i) => i.v > 0.5);
    const msg = encodeURIComponent(CONFIG.mensagemWhats + (S._id ? `\nCódigo: ${S._id}` : ""));
    /* os valores reais não vão para a tela: só números de enfeite, borrados */
    const falso = (v) => R$c(v).replace(/\d/g, () => Math.floor(Math.random() * 10));
    tela(`<div class="hero">
        <div class="l">${esc(primeiro())}, ${S.aindaTrabalha ? "se fosse demitido(a) hoje, você poderia receber" : "seu cálculo está pronto. Você pode ter a receber"}</div>
        <div class="v"><span class="blur" aria-hidden="true">${falso(r.max)}</span></div>
        <div class="r">${r.recebeuTudo ? "Somando possíveis diferenças e direitos extras" : r.extras > 0 ? "Somando as verbas da rescisão e os possíveis direitos extras" : "Somando as verbas que a lei garante"}</div>
        <span class="pill">🔒 Valor liberado pelo WhatsApp</span>
      </div>
      <div class="card list">
        <div class="kicker" style="margin-bottom:2px">O que entrou no seu cálculo</div>
        ${itens.map((i) => `<div class="li"><span>${i.t}</span><em class="blur" aria-hidden="true">${falso(i.v)}</em></div>`).join("")}
        <div class="lock">🔒 Receba o cálculo completo, item por item, pelo WhatsApp</div>
      </div>
      ${r.alertas.map((a) => `<div class="alert ${a.ok ? "ok" : ""}"><b>${a.t}</b> ${a.d}</div>`).join("")}
      <div class="semcusto"><span aria-hidden="true">✓</span><div><b>Você não tem custo nenhum para entrar com o processo.</b> Pode chamar sem receio: a conversa sobre o seu caso também é sem custo.</div></div>
      <a class="cta wa" id="wa" href="https://wa.me/${CONFIG.whatsapp}?text=${msg}" target="_blank" rel="noopener">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>
        Receber meu cálculo completo</a>
      <p class="fine">${r.convite}</p>
      <p class="fine">Estimativa automática com base nas suas respostas, sem valor de laudo ou parecer. O valor real depende dos documentos e da análise do caso.</p>`);
    $("wa").onclick = () => marcarClique();
  }
}
function esc(t) {
  return String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function numBR(t) {
  t = String(t || "").replace(/[^\d,.-]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  return Number(t) || 0;
}
function chipAdic(a) {
  return a
    ? `<div class="chips"><span class="chip">⚡ Pode ter direito a ${a.txt}: +${Math.round(a.pct * 100)}%</span></div>`
    : "";
}
const min = (t) => {
  const [h, m] = String(t || "0:0")
    .split(":")
    .map(Number);
  return (h || 0) * 60 + (m || 0);
};
const dur = (a, b) => {
  if (!a || !b) return 0;
  let d = min(b) - min(a);
  if (d < 0) d += 1440;
  return d / 60;
};
const fmtH = (h) => {
  const t = Math.round(h * 60);
  return `${Math.floor(t / 60)}h${String(t % 60).padStart(2, "0")}`;
};
function jornada() {
  const H = S.h,
    dia = dur(H.e1, H.s1) + dur(H.e2, H.s2),
    sab = H.sab ? dur(H.se, H.ss) : 0;
  const intervalo = H.s1 && H.e2 && H.e2 !== H.s1 ? dur(H.s1, H.e2) : 0;
  const semana = dia * 5 + sab;
  const heDia = Math.max(0, dia - 8) * 5 + Math.max(0, sab - 8);
  const heSemana = Math.max(heDia, semana - 44);
  const intervaloCurto = dia > 6 && (dur(H.e2, H.s2) === 0 || intervalo < 1);
  return { dia, sab, semana, heSemana, intervalo, intervaloCurto };
}

/* ---------- Cálculo (motor da calculadora + extras) ---------- */
function mesesEntre(a, b) {
  return Math.max(0, (b - a) / (864e5 * 30.4375));
}
function calcularTudo() {
  const sal = numBR(S.salario),
    adm = S.admissao,
    sai = S.saida;
  const semCarteira = S.carteira === "nao",
    parte = S.carteira === "parte";
  const mod =
    {
      semJusta: "semJusta",
      pedido: "pedido",
      justa: "justa",
      acordo: "acordo",
      indireta: "indireta",
      ainda: "semJusta",
    }[S.motivo] || "semJusta";
  const aviso = mod === "pedido" ? "trabalhado" : "indenizado";
  const naoRecebeu = S.recebeu === "nao",
    recebeuTudo = S.recebeu === "sim";
  const s = {
    contexto: semCarteira ? "vinculo" : "regular",
    formaVinculo: "semRegistro",
    categoria: "clt",
    modalidade: mod,
    aviso,
    admissao: adm,
    saida: sai,
    ajuizamento: semCarteira ? ISO(hoje) : "",
    salarios: [{ desde: "", valor: sal }],
    adicionais: 0,
    variaveis: 0,
    feriasGozadas: S.feriasVencidas === "sim" ? 0 : 99,
    faltasVenc: 0,
    faltasProp: 0,
    saldoDias: "",
    saldoFgts: "",
    atrasados: 0,
    fgtsAtraso: 0,
    anos13: 0,
    dependentes: 0,
    adiant13: 0,
    pensao: 0,
    outrosDesc: 0,
    outrosCred: 0,
    pagos: 0,
    corrPct: 0,
    honPct: 0,
    descTrib: true,
    segSol: "1",
    mesesAnt: 0,
    m477: semCarteira || naoRecebeu,
    m467: false,
    segInd: false,
    soPedidos: false,
    itens: [],
  };
  let R;
  try {
    R = calcular(s);
  } catch (e) {
    R = { ok: false };
  }
  const itens = [];
  let base = 0;
  if (R.ok) {
    const g = (re) => R.linhas.filter((l) => re.test(l.label) && l.g !== "desc").reduce((a, l) => a + l.v, 0);
    const rescisao = g(/^(Saldo|Aviso|13º|Férias|1\/3)/),
      fgts = R.fgts,
      multa477 = g(/^Multa do art\. 477/);
    base = recebeuTudo ? 0 : Math.max(0, rescisao + fgts + multa477);
    if (!recebeuTudo) {
      itens.push({ t: "Verbas da rescisão (saldo, aviso, 13º e férias)", v: rescisao });
      if (fgts > 0)
        itens.push({
          t: semCarteira ? "FGTS de todo o período + multa de 40%" : "FGTS da rescisão + multa de 40%",
          v: fgts,
        });
      if (multa477 > 0) itens.push({ t: "Multa por atraso no pagamento", v: multa477 });
    }
  }
  /* extras possíveis */
  const ini = new Date(adm + "T12:00:00"),
    fim = new Date(sai + "T12:00:00");
  const lim = new Date(hoje.getTime() - 5 * 365.25 * 864e5);
  const meses = Math.min(60, mesesEntre(ini < lim ? lim : ini, fim));
  const reflexo = (v) => v * (1 + 1 / 12 + ((1 / 12) * 4) / 3) + v * (1 + 1 / 12) * 0.08 * 1.4; // 13º, férias + 1/3, FGTS + 40%
  let extras = 0;
  const a = adicionalDaFuncao(S.funcao);
  if (a) {
    const mensal = a.tipo === "peric" ? sal * a.pct : 1621 * a.pct;
    const v = reflexo(mensal * meses);
    extras += v;
    itens.push({
      t: `Possível ${a.tipo === "peric" ? "adicional de periculosidade" : "adicional de insalubridade"} (${Math.round(a.pct * 100)}%)`,
      v,
    });
  }
  const j = jornada();
  if (j.heSemana > 0.01) {
    const v = reflexo(((j.heSemana * 4.2857 * meses * sal) / 220) * 1.5 * (1 + 1 / 6));
    extras += v;
    itens.push({ t: `Horas extras (${fmtH(j.heSemana)} por semana)`, v });
  }
  if (j.intervaloCurto) {
    const falta = Math.max(0, 1 - j.intervalo);
    const v = ((falta * 21.7 * meses * sal) / 220) * 1.5;
    extras += v;
    if (v > 1) itens.push({ t: "Intervalo de almoço não concedido", v });
  }
  itens.sort((x, y) => y.v - x.v);
  /* prazo de 2 anos */
  const prazo = new Date(fim);
  prazo.setFullYear(prazo.getFullYear() + 2);
  const prazoOk = S.aindaTrabalha || prazo >= hoje;
  const alertas = [];
  if (semCarteira)
    alertas.push({
      t: "Sem carteira assinada?",
      d: "Você pode ter direito ao reconhecimento do vínculo, com FGTS de todo o período, férias, 13º e seguro-desemprego.",
    });
  if (parte)
    alertas.push({
      t: "Parte do tempo sem registro?",
      d: "O período sem carteira também gera FGTS, férias e 13º. Ele entra na análise completa.",
    });
  if (naoRecebeu && !semCarteira)
    alertas.push({
      t: "Não recebeu a rescisão?",
      d: "Depois de 10 dias a empresa deve uma multa de 1 salário, além de todas as verbas.",
    });
  if (S.motivo === "justa")
    alertas.push({
      t: "Justa causa pode ser revertida.",
      d: "Se for revertida, você passa a ter aviso prévio, multa de 40% do FGTS e seguro-desemprego.",
    });
  if (a)
    alertas.push({
      t: "Sua função pode ter adicional.",
      d: `Pela sua função, existe chance de ${a.txt}, que só a análise do caso confirma.`,
    });
  if (!S.aindaTrabalha)
    alertas.push({
      t: "O prazo para cobrar começa a correr no dia da saída.",
      d: "Quanto antes você agir, mais fácil reunir provas e testemunhas.",
    });
  alertas.push({
    t: "Sofreu assédio ou humilhação no trabalho?",
    d: "Cobranças abusivas, xingamentos, humilhações ou tratamento discriminatório podem gerar indenização por dano moral. O valor depende da análise do juiz em cada caso.",
  });
  const min = base,
    max = base + extras;
  const convite =
    naoRecebeu || semCarteira || parte || extras > 0
      ? "Se você não recebeu esses valores ou não tinha carteira assinada, fale com o escritório. A primeira conversa é sem custo."
      : "Ficou com dúvida sobre algum valor? Fale com o escritório. A primeira conversa é sem custo.";
  return {
    min,
    max,
    itens,
    alertas,
    prazo: ISO(prazo),
    prazoOk,
    recebeuTudo,
    convite,
    extras,
    base,
    adic: a ? a.txt : "",
    adicObj: a,
    heSemana: j.heSemana,
    semana: j.semana,
    meses,
    jor: j,
    sal,
  };
}

/* ---------- CRM ---------- */
function pontuar(r) {
  if (!r.prazoOk) return "frio";
  let p = 0;
  if (S.recebeu === "nao") p += 3;
  if (S.carteira !== "sim") p += 3;
  if (r.extras > 0) p += 2;
  if (r.heSemana > 2) p += 1;
  if (S.motivo === "justa" || S.motivo === "indireta") p += 1;
  if (r.max > 10000) p += 1;
  return p >= 5 ? "quente" : p >= 3 ? "morno" : "frio";
}
function enviar(corpo) {
  if (!CONFIG.webhook) return Promise.resolve();
  return fetch(CONFIG.webhook, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(corpo),
  }).catch(() => {});
}
/* Código curto do lead: 5 caracteres, sem letras e números que se confundem (O/0, I/1) */
function novoCodigo() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
    b = new Uint8Array(5);
  try {
    crypto.getRandomValues(b);
  } catch (e) {
    for (let i = 0; i < 5; i++) b[i] = Math.floor(Math.random() * 256);
  }
  return [...b].map((n) => A[n % A.length]).join("");
}
function salvarLead(r) {
  const lead = {
    id: novoCodigo(),
    criado: new Date().toISOString(),
    status: "novo",
    nome: S.nome,
    whatsapp: S.whats,
    email: S.email,
    carteira: S.carteira,
    admissao: S.admissao,
    saida: S.aindaTrabalha ? "" : S.saida,
    aindaTrabalha: S.aindaTrabalha,
    motivo: S.motivo,
    funcao: S.funcao,
    salario: numBR(S.salario),
    horario: `${S.h.e1}-${S.h.s1} / ${S.h.e2}-${S.h.s2}${S.h.sab ? ` · sáb ${S.h.se}-${S.h.ss}` : ""}`,
    horasSemana: +r.semana.toFixed(2),
    feriasVencidas: S.feriasVencidas,
    recebeu: S.recebeu,
    adicional: r.adic,
    estimativaMin: Math.round(r.min),
    estimativaMax: Math.round(r.max),
    prazo: r.prazo,
    temperatura: pontuar(r),
    clicouWhats: false,
    consentimento: true,
    ...UTM,
  };
  S._id = lead.id;
  if (CONFIG.webhook)
    enviar({ acao: "novo", lead }).then(() => enviarPDFdoLead(lead)); // o PDF só vai depois que a linha do lead existir
  else {
    const L = store.get("crm.leads", []);
    L.unshift(lead);
    store.set("crm.leads", L);
  } // modo protótipo, sem planilha
}
function marcarClique() {
  if (!S._id) return;
  if (CONFIG.webhook) enviar({ acao: "clique", id: S._id });
  else {
    const L = store.get("crm.leads", []);
    const l = L.find((x) => x.id === S._id);
    if (l) {
      l.clicouWhats = true;
      store.set("crm.leads", L);
    }
  }
}
const MOT = {
  semJusta: "Sem justa causa",
  pedido: "Pediu demissão",
  justa: "Justa causa",
  acordo: "Acordo",
  indireta: "Culpa da empresa",
  ainda: "Ainda trabalha",
};
const CART = { sim: "Com carteira", nao: "Sem carteira", parte: "Parte sem registro" };
const REC = { nao: "Não recebeu", parte: "Recebeu parte", sim: "Recebeu tudo", ainda: "—" };
const STATUS = [
  ["novo", "Novo"],
  ["contatado", "Contatado"],
  ["consulta", "Consulta marcada"],
  ["cliente", "Virou cliente"],
  ["perdido", "Perdido"],
];
let filtro = { q: "", temp: "", status: "" },
  LEADS = [],
  chave = "",
  carregando = false,
  erroCRM = "";
const sim = (v) => v === true || v === "true" || v === "TRUE";

function crm() {
  $("quiz").hidden = true;
  $("crm").hidden = false;
  try {
    chave = sessionStorage.getItem("crm.chave") || "";
  } catch (e) {}
  if (!CONFIG.webhook) {
    LEADS = store.get("crm.leads", []);
    desenharCRM();
    return;
  }
  if (!chave) {
    telaSenha();
    return;
  }
  carregar();
}
function telaSenha(msg) {
  $("crm").innerHTML = `<div class="wrap" style="min-height:auto;padding-top:40px">
    <div class="top"><img class="logo" src="${LOGO}" alt="${esc(CONFIG.escritorio)}"><button class="back" onclick="voltarAoQuiz()">← Voltar ao quiz</button></div>
    <h2 style="margin-top:20px">Área do escritório</h2><p class="sub">Digite a senha do CRM para ver os leads.</p>
    <div class="card"><label class="field"><span>Senha</span><input class="in" type="password" id="senha" autocomplete="current-password"></label>
    ${msg ? `<p style="color:#c62828;font-weight:600;font-size:14px">${msg}</p>` : ""}
    <button class="cta" id="entrar" type="button">Entrar</button></div></div>`;
  const i = $("senha");
  setTimeout(() => i.focus(), 50);
  const ok = () => {
    chave = i.value.trim();
    if (!chave) return;
    carregar(true);
  };
  $("entrar").onclick = ok;
  i.onkeydown = (e) => {
    if (e.key === "Enter") ok();
  };
}
async function carregar(primeira) {
  carregando = true;
  erroCRM = "";
  if (!primeira) desenharCRM();
  try {
    const r = await fetch(`${CONFIG.webhook}?acao=listar&chave=${encodeURIComponent(chave)}&t=${Date.now()}`);
    const j = await r.json();
    if (!j.ok) {
      try {
        sessionStorage.removeItem("crm.chave");
      } catch (e) {}
      chave = "";
      carregando = false;
      telaSenha("Senha incorreta.");
      return;
    }
    try {
      sessionStorage.setItem("crm.chave", chave);
    } catch (e) {}
    LEADS = j.leads || [];
  } catch (e) {
    erroCRM = "Não foi possível carregar a planilha. Verifique a internet e tente atualizar.";
  }
  carregando = false;
  desenharCRM();
}
function salvar(acao, l, extra) {
  if (CONFIG.webhook) return enviar({ acao, id: l.id, chave, ...extra });
  const L = store.get("crm.leads", []),
    i = L.findIndex((x) => x.id === l.id);
  if (i >= 0) {
    if (acao === "excluir") L.splice(i, 1);
    else Object.assign(L[i], extra.status !== undefined ? { status: extra.status } : { anotacoes: extra.texto });
    store.set("crm.leads", L);
  }
}
function desenharCRM() {
  const L = LEADS;
  const f = L.filter(
    (l) =>
      (!filtro.temp || l.temperatura === filtro.temp) &&
      (!filtro.status || l.status === filtro.status) &&
      (!filtro.q || norm(l.nome + " " + l.funcao + " " + l.whatsapp + " " + l.email).includes(norm(filtro.q))),
  );
  const k = (fn) => L.filter(fn).length;
  const soma = L.reduce((a, l) => a + (Number(l.estimativaMax) || 0), 0);
  $("crm").innerHTML = `
    <div class="top"><img class="logo" src="${LOGO}" alt="${esc(CONFIG.escritorio)}"><button class="back" onclick="voltarAoQuiz()">← Voltar ao quiz</button></div>
    <h1>Leads do quiz</h1>
    <p class="sub">${CONFIG.webhook ? "Ligado à planilha do Google. Status e anotações ficam salvos lá." : "Protótipo sem planilha: os leads ficam só neste navegador."}</p>
    ${erroCRM ? `<div class="alert"><b>Atenção.</b> ${erroCRM}</div>` : ""}
    <div class="kpis">
      <div class="kpi"><b>${L.length}</b><span>Leads</span></div>
      <div class="kpi"><b>${k((l) => l.temperatura === "quente")}</b><span>Quentes</span></div>
      <div class="kpi"><b>${k((l) => sim(l.clicouWhats))}</b><span>Clicaram no WhatsApp</span></div>
      <div class="kpi"><b>${k((l) => l.status === "cliente")}</b><span>Viraram clientes</span></div>
      <div class="kpi"><b>${R$(soma)}</b><span>Potencial estimado</span></div>
    </div>
    <div class="tools">
      <input class="in" id="q" placeholder="Buscar por nome, função, telefone…" value="${esc(filtro.q)}">
      <select class="in" id="ft"><option value="">Todas as temperaturas</option><option value="quente">Quentes</option><option value="morno">Mornos</option><option value="frio">Frios</option></select>
      <select class="in" id="fs"><option value="">Todos os status</option>${STATUS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>
      ${CONFIG.webhook ? `<button class="btn" id="att">${carregando ? "Atualizando…" : "Atualizar"}</button>` : ""}
      <button class="btn" id="csv">Exportar CSV</button>
      ${CONFIG.webhook ? '<button class="btn" id="sair">Sair</button>' : ""}
    </div>
    <div class="leads">${carregando && !L.length ? '<p class="empty">Carregando leads da planilha…</p>' : f.length ? f.map(cardLead).join("") : '<p class="empty">Nenhum lead ainda.</p>'}</div>`;
  $("ft").value = filtro.temp;
  $("fs").value = filtro.status;
  $("q").oninput = (e) => {
    filtro.q = e.target.value;
    const p = e.target.selectionStart;
    desenharCRM();
    const n = $("q");
    n.focus();
    n.setSelectionRange(p, p);
  };
  $("ft").onchange = (e) => {
    filtro.temp = e.target.value;
    desenharCRM();
  };
  $("fs").onchange = (e) => {
    filtro.status = e.target.value;
    desenharCRM();
  };
  $("csv").onclick = exportarCSV;
  if ($("att")) $("att").onclick = () => carregar();
  if ($("sair"))
    $("sair").onclick = () => {
      try {
        sessionStorage.removeItem("crm.chave");
      } catch (e) {}
      chave = "";
      LEADS = [];
      voltarAoQuiz();
    };
  document.querySelectorAll("[data-st]").forEach(
    (s) =>
      (s.onchange = () => {
        const l = LEADS.find((x) => x.id === s.dataset.st);
        if (!l) return;
        l.status = s.value;
        salvar("status", l, { status: s.value });
        desenharCRM();
      }),
  );
  document.querySelectorAll("[data-nota]").forEach(
    (t) =>
      (t.onchange = () => {
        const l = LEADS.find((x) => x.id === t.dataset.nota);
        if (!l) return;
        l.anotacoes = t.value;
        salvar("anotar", l, { texto: t.value });
      }),
  );
  document.querySelectorAll("[data-pdf]").forEach(
    (b) =>
      (b.onclick = () => {
        const l = LEADS.find((x) => x.id === b.dataset.pdf);
        if (l) pdfDoLead(l);
      }),
  );
  document.querySelectorAll("[data-del]").forEach(
    (b) =>
      (b.onclick = () => {
        const l = LEADS.find((x) => x.id === b.dataset.del);
        if (!l || !confirm(`Excluir o lead de ${l.nome}? Ele sai também da planilha.`)) return;
        LEADS = LEADS.filter((x) => x !== l);
        salvar("excluir", l, {});
        desenharCRM();
      }),
  );
}
function cardLead(l) {
  const tel = String(l.whatsapp || "").replace(/\D/g, "");
  const oi = encodeURIComponent(
    `Olá, ${String(l.nome).split(" ")[0]}! Aqui é do escritório ${CONFIG.escritorio}. Recebemos o seu cálculo de rescisão e podemos conversar sobre ele.`,
  );
  const tt = { quente: ["t-q", "Quente"], morno: ["t-m", "Morno"], frio: ["t-f", "Frio"] }[l.temperatura] || [
    "t-f",
    "—",
  ];
  const quando = l.criado ? new Date(l.criado).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "";
  const d = (v) => (v ? dtBR(String(v).slice(0, 10)) : "");
  return `<article class="lead">
    <div><h3>${esc(l.nome)} <span class="tag ${tt[0]}">${tt[1]}</span>${sim(l.clicouWhats) ? '<span class="tag" style="background:var(--ok-soft);color:var(--ok)">Clicou no WhatsApp</span>' : ""}</h3>
      <div class="meta">${esc(l.funcao)} · ${CART[l.carteira] || ""} · ${MOT[l.motivo] || ""} · ${REC[l.recebeu] || ""}</div>
      <div class="meta">${esc(l.whatsapp)} · ${esc(l.email)} · ${quando} · Código: <b>${esc(l.id)}</b></div></div>
    <div class="val">${R$(Number(l.estimativaMax))}<div class="meta" style="font-weight:600">prazo ${d(l.prazo)}</div></div>
    <div class="act">
      <select data-st="${esc(l.id)}" aria-label="Status">${STATUS.map(([v, t]) => `<option value="${v}" ${l.status === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      ${tel ? `<a class="wa-s" href="https://wa.me/55${tel}?text=${oi}" target="_blank" rel="noopener">Chamar no WhatsApp</a>` : ""}
      ${l.pdfId || l.pdf ? `<a class="btn" href="${esc(l.pdfId ? "https://drive.google.com/file/d/" + encodeURIComponent(l.pdfId) + "/view" : l.pdf)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">PDF salvo no Drive</a>` : ""}
      <button class="btn" data-pdf="${esc(l.id)}">PDF do cálculo</button>
      <button class="btn" data-del="${esc(l.id)}">Excluir</button>
    </div>
    <details><summary>Ver respostas e anotações</summary><dl>
      <dt>Admissão</dt><dd>${d(l.admissao)}</dd><dt>Saída</dt><dd>${sim(l.aindaTrabalha) ? "Ainda trabalha" : d(l.saida)}</dd>
      <dt>Salário</dt><dd>${R$c(Number(l.salario))}</dd><dt>Horário</dt><dd>${esc(l.horario)} (${esc(l.horasSemana)} h/semana)</dd>
      <dt>Férias vencidas</dt><dd>${{ sim: "Sim", nao: "Não", naosei: "Não sabe" }[l.feriasVencidas] || ""}</dd>
      <dt>Adicional possível</dt><dd>${esc(l.adicional) || "—"}</dd>
      <dt>Estimativa</dt><dd>${R$(Number(l.estimativaMin))} a ${R$(Number(l.estimativaMax))}</dd>
      ${l.utm_source ? `<dt>Origem</dt><dd>${esc([l.utm_source, l.utm_medium, l.utm_campaign].filter(Boolean).join(" / "))}</dd>` : ""}
    </dl>
    <textarea class="in" data-nota="${esc(l.id)}" rows="2" placeholder="Anotações sobre o atendimento" style="margin-top:10px;min-height:64px;font-size:15px">${esc(l.anotacoes)}</textarea>
    </details>
  </article>`;
}
/* PDF do lead: refaz o cálculo com as respostas e abre a calculadora completa, que gera o PDF */
const dataISO = (v) => (v ? String(v).slice(0, 10) : "");
const brNum = (v) => (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function horarioDoLead(t) {
  const [dia, sab] = String(t || "").split(" · sáb ");
  const [m, tarde] = (dia || "").split(" / ");
  const [e1, s1] = (m || "").split("-"),
    [e2, s2] = (tarde || "").split("-"),
    [se, ss] = (sab || "").split("-");
  return { e1: e1 || "", s1: s1 || "", e2: e2 || "", s2: s2 || "", sab: !!sab, se: se || "08:00", ss: ss || "12:00" };
}
function pdfDoLead(l) {
  const caso = casoDoLead(l);
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify({ caso, pdf: 1 }))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  window.open(CONFIG.calculadora + "#caso=" + b64, "_blank", "noopener");
}
/* Gera o PDF com o mesmo gerador da calculadora (página carregada de forma invisível) e devolve o base64 puro */
function gerarPDFbase64(caso) {
  return new Promise((ok, falha) => {
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    f.tabIndex = -1;
    f.style.cssText =
      "position:fixed;left:-10000px;top:0;width:1024px;height:900px;border:0;opacity:0;pointer-events:none";
    const fim = (r) => {
      clearTimeout(t);
      setTimeout(() => f.remove(), 0);
      r();
    };
    const t = setTimeout(() => fim(() => falha(new Error("tempo esgotado"))), 60000);
    f.onload = async () => {
      try {
        const w = f.contentWindow;
        w.aplicar(caso);
        await w.carregarPDF();
        const doc = w.gerarPDF();
        const uri = doc.output("datauristring");
        fim(() => ok(uri.slice(uri.indexOf(",") + 1)));
      } catch (e) {
        fim(() => falha(e));
      }
    };
    f.src = CONFIG.calculadora;
    document.body.appendChild(f);
  });
}
async function enviarPDFdoLead(lead) {
  try {
    const pdf = await gerarPDFbase64(casoDoLead(lead));
    await enviar({
      acao: "pdf",
      id: lead.id,
      nomeArquivo: `Calculo - ${String(lead.nome || "").trim() || lead.id}.pdf`,
      pdf,
    });
  } catch (e) {}
}
function casoDoLead(l) {
  const antes = JSON.parse(JSON.stringify(S));
  let caso;
  try {
    const ainda = sim(l.aindaTrabalha);
    Object.assign(S, {
      nome: String(l.nome || ""),
      carteira: l.carteira,
      admissao: dataISO(l.admissao),
      aindaTrabalha: ainda,
      saida: ainda ? dataISO(l.criado) || ISO(hoje) : dataISO(l.saida),
      motivo: l.motivo || "semJusta",
      funcao: String(l.funcao || ""),
      salario: brNum(l.salario),
      feriasVencidas: l.feriasVencidas,
      recebeu: l.recebeu || "nao",
    });
    S.h = horarioDoLead(l.horario);
    const r = calcularTudo(),
      meses = r.meses.toLocaleString("pt-BR", { maximumFractionDigits: 1 }),
      hora = brNum(r.sal / 220);
    const reflexos = "com reflexos em 13º, férias + 1/3 e FGTS + 40%";
    const itens = [];
    for (const i of r.itens) {
      let calc = "";
      if (/^Possível adicional/.test(i.t) && r.adicObj) {
        const a = r.adicObj;
        calc = `${Math.round(a.pct * 100)}% ${a.tipo === "peric" ? "do salário de R$ " + brNum(r.sal) : "do salário mínimo (R$ 1.621,00)"} × ${meses} meses, ${reflexos}. Depende de perícia: ${a.txt}`;
      } else if (/^Horas extras/.test(i.t))
        calc = `${fmtH(r.heSemana)} extras por semana × 4,29 semanas × ${meses} meses × hora de R$ ${hora} × 1,5, mais DSR (1/6), ${reflexos}. Horário informado: ${l.horario}`;
      else if (/^Intervalo/.test(i.t))
        calc = `Intervalo menor que 1 h: diferença × 21,7 dias × ${meses} meses × hora de R$ ${hora} × 1,5. Natureza indenizatória (CLT, art. 71, §4º)`;
      else continue;
      itens.push({ desc: i.t, calc: "Estimativa pelas respostas do quiz: " + calc, valor: brNum(i.v), g: "acresc" });
    }
    const vinc = S.carteira === "nao";
    const mod =
      {
        semJusta: "semJusta",
        pedido: "pedido",
        justa: "justa",
        acordo: "acordo",
        indireta: "indireta",
        ainda: "semJusta",
      }[S.motivo] || "semJusta";
    caso = {
      contexto: vinc ? "vinculo" : "regular",
      formaVinculo: "semRegistro",
      revertido: "justa",
      categoria: "clt",
      modalidade: mod,
      aviso: mod === "pedido" ? "trabalhado" : "indenizado",
      admissao: S.admissao,
      saida: S.saida,
      ajuizamento: vinc ? ISO(hoje) : "",
      salarios: [{ desde: "", valor: brNum(r.sal) }],
      feriasGozadas: S.feriasVencidas === "sim" ? "0" : "99",
      saldoDias: "",
      saldoFgts: "",
      estabTipo: "",
      segSol: "1",
      m477: vinc || S.recebeu === "nao",
      m467: false,
      segInd: false,
      descTrib: true,
      soPedidos: S.recebeu === "sim",
      pdfNotas: false,
      idEmpregado: String(l.nome || ""),
      idEmpregador: "",
      idProcesso: "Pré-cálculo do quiz",
      itens,
    };
  } finally {
    const res = S._res;
    Object.keys(S).forEach((k) => delete S[k]);
    Object.assign(S, antes);
    if (res) S._res = res;
  }
  return caso;
}
function exportarCSV() {
  const L = LEADS;
  if (!L.length) return;
  const cols = [
    "criado",
    "status",
    "temperatura",
    "nome",
    "whatsapp",
    "email",
    "carteira",
    "motivo",
    "recebeu",
    "funcao",
    "salario",
    "admissao",
    "saida",
    "horario",
    "horasSemana",
    "feriasVencidas",
    "adicional",
    "estimativaMin",
    "estimativaMax",
    "prazo",
    "clicouWhats",
    "anotacoes",
    "utm_source",
    "utm_medium",
    "utm_campaign",
  ];
  const csv = [cols.join(";")]
    .concat(L.map((l) => cols.map((c) => `"${String(l[c] ?? "").replace(/"/g, '""')}"`).join(";")))
    .join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
  a.download = "leads-rescisao.csv";
  a.click();
}

/* ---------- Início ---------- */
$("rodape").textContent = CONFIG.rodape;
document.querySelectorAll("img.logo").forEach((i) => (i.src = LOGO));
const ADMIN = /\/loginadmin-callegaro\/?$/;
function voltarAoQuiz() {
  if (ADMIN.test(location.pathname)) location.href = "/calculadora-trabalhista";
  else location.hash = "";
}
function rota() {
  if (location.hash === "#loginadmin-callegaro" || ADMIN.test(location.pathname)) crm();
  else {
    $("crm").hidden = true;
    $("quiz").hidden = false;
    progresso();
    render();
  }
}
window.addEventListener("hashchange", rota);
rota();
