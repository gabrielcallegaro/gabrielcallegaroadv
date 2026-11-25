/* ===== Motor de cálculo (sem acesso à página) ===== */
const BASE_TABS = {
  2024:{sm:1412,inss:[[1412,.075],[2666.68,.09],[4000.03,.12],[7786.02,.14]],ir:[[2259.20,0,0],[2826.65,.075,169.44],[3751.05,.15,381.44],[4664.68,.225,662.77],[Infinity,.275,896]],dep:189.59,simp:564.80,reducao:false,seg:{f1:2041.39,f2:3402.65,base:1633.10,teto:2313.74}},
  2025:{sm:1518,inss:[[1518,.075],[2793.88,.09],[4190.83,.12],[8157.41,.14]],ir:[[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]],dep:189.59,simp:607.20,reducao:false,seg:{f1:2138.76,f2:3564.96,base:1711.01,teto:2424.11}},
  2026:{sm:1621,inss:[[1621,.075],[2902.84,.09],[4354.27,.12],[8475.55,.14]],ir:[[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]],dep:189.59,simp:607.20,reducao:true,seg:{f1:2222.17,f2:3703.99,base:1777.74,teto:2518.65}}
};
let TAB_OVERRIDES = {};
function tabela(ano){
  if(TAB_OVERRIDES[ano]) return {t:TAB_OVERRIDES[ano],ano,exato:true};
  if(BASE_TABS[ano]) return {t:BASE_TABS[ano],ano,exato:true};
  const anos=[...new Set([...Object.keys(BASE_TABS),...Object.keys(TAB_OVERRIDES)])].map(Number).sort((a,b)=>a-b);
  const anterior=anos.filter(a=>a<ano).pop();
  const usado=anterior||anos[0];
  return {t:TAB_OVERRIDES[usado]||BASE_TABS[usado],ano:usado,exato:false};
}

const MODS = {
  semJusta:{g:'Iniciativa do empregador',label:'Dispensa sem justa causa',aviso:'emp',prop:1,multa:.4,saque:1,seguro:1,base:'CLT, arts. 477 e 487'},
  justa:{g:'Iniciativa do empregador',label:'Justa causa (art. 482)',prop:0,multa:0,saque:0,seguro:0,base:'CLT, art. 482; Súm. 171 TST',nota:'Na justa causa não há 13º nem férias proporcionais. As férias vencidas continuam devidas (art. 146).'},
  ant479:{g:'Contrato a prazo',label:'Rescisão antecipada pelo empregador (art. 479)',prazo:1,prop:1,multa:.4,saque:1,seguro:1,base:'CLT, art. 479',nota:'Cabe a indenização de metade da remuneração do período restante, com multa de 40% do FGTS (Decreto 99.684/90, art. 14).'},
  asseg:{g:'Contrato a prazo',label:'Rescisão antecipada com cláusula assecuratória (art. 481)',aviso:'emp',prop:1,multa:.4,saque:1,seguro:1,base:'CLT, art. 481; Súm. 163 TST',nota:'Com a cláusula do art. 481, aplicam-se as regras do contrato por prazo indeterminado, inclusive aviso prévio.'},
  termo:{g:'Contrato a prazo',label:'Término no prazo ajustado (experiência ou determinado)',prop:1,multa:0,saque:1,seguro:0,base:'CLT, arts. 443 e 445; Súm. 125 TST',nota:'Sem aviso e sem multa do FGTS. Se o trabalho continuou depois do termo, o contrato passa a ser indeterminado (art. 451).'},
  ant480:{g:'Contrato a prazo',label:'Rescisão antecipada pelo empregado (art. 480)',prazo:1,prop:1,multa:0,saque:0,seguro:0,base:'CLT, art. 480',nota:'O desconto é o limite legal (metade do período restante). Na prática depende de prejuízo comprovado pelo empregador.'},
  safra:{g:'Contrato a prazo',label:'Fim de contrato de safra',prop:1,multa:0,saque:1,seguro:0,base:'Lei 5.889/73, art. 14',nota:'Inclui a indenização de 1/12 do salário por mês de serviço ou fração superior a 14 dias.'},
  aprendiz:{g:'Contrato a prazo',label:'Aprendiz: término ou hipóteses do art. 433',prop:1,multa:0,saque:1,seguro:0,base:'CLT, art. 433',nota:'Nas hipóteses do art. 433 não se aplicam os arts. 479 e 480. Dispensa fora dessas hipóteses segue a regra da rescisão antecipada.'},
  pedido:{g:'Iniciativa do empregado',label:'Pedido de demissão',aviso:'empr',prop:1,multa:0,saque:0,seguro:0,base:'CLT, art. 487, §2º; Súm. 171 e 261 TST',nota:'Férias proporcionais são devidas mesmo com menos de 1 ano (Súm. 261). Com mais de 1 ano de contrato, após a Reforma, não é preciso homologação sindical.'},
  indireta:{g:'Iniciativa do empregado',label:'Rescisão indireta (art. 483)',aviso:'ind',prop:1,multa:.4,saque:1,seguro:1,base:'CLT, art. 483 e §3º',nota:'Mesmas verbas da dispensa sem justa causa, com aviso indenizado (art. 487, §4º).'},
  aposent:{g:'Iniciativa do empregado',label:'Desligamento por aposentadoria voluntária',aviso:'empr',prop:1,multa:0,saque:1,seguro:0,base:'OJ 361 SDI-1; STF, ADI 1.721',nota:'A aposentadoria não extingue o contrato. Se o empregado pede para sair, equivale ao pedido de demissão, com saque do FGTS. Dispensa após a aposentadoria mantém a multa sobre todo o período.'},
  acordo:{g:'Consenso ou culpa de ambos',label:'Acordo (art. 484-A)',aviso:'metade',prop:1,multa:.2,saque:.8,seguro:0,base:'CLT, art. 484-A',nota:'Aviso indenizado e multa pela metade, saque de 80% e sem seguro-desemprego. A calculadora projeta apenas os dias pagos do aviso. Parte da doutrina projeta o período integral, o que pode acrescentar avos.'},
  culpa:{g:'Consenso ou culpa de ambos',label:'Culpa recíproca (art. 484)',aviso:'culpa',prop:.5,multa:.2,saque:1,seguro:0,base:'CLT, art. 484; Súm. 14 TST; Lei 8.036/90, art. 18, §2º',nota:'50% de aviso, 13º e férias proporcionais (Súm. 14). Férias vencidas e saldo de salário são integrais.'},
  extincao:{g:'Fim da atividade ou morte',label:'Extinção da empresa, falência ou morte do empregador',aviso:'ind',prop:1,multa:.4,saque:1,seguro:1,base:'CLT, arts. 449, 483, §2º e 485; Súm. 44 TST',nota:'O risco do negócio é do empregador, e o aviso é devido (Súm. 44). Massa falida não paga as multas dos arts. 467 e 477 (Súm. 388).'},
  fm:{g:'Fim da atividade ou morte',label:'Força maior com extinção do estabelecimento (art. 502)',prop:1,multa:.2,saque:1,seguro:0,base:'CLT, arts. 501 e 502; Lei 8.036/90, art. 18, §2º',nota:'Multa do FGTS de 20%. Falsa alegação de força maior garante o valor integral (art. 504).'},
  factum:{g:'Fim da atividade ou morte',label:'Fato do príncipe (art. 486)',aviso:'ind',prop:1,multa:.4,saque:1,seguro:1,base:'CLT, art. 486',nota:'A indenização pode ser atribuída ao ente público responsável. A tese é restritiva e foi muito afastada nos casos da pandemia.'},
  morte:{g:'Fim da atividade ou morte',label:'Morte do empregado',prop:1,multa:0,saque:1,seguro:0,base:'Lei 6.858/80; Lei 8.036/90, art. 20, IV',nota:'Valores pagos aos dependentes habilitados na Previdência ou sucessores, em cotas iguais, sem inventário (Lei 6.858/80).'},
  compulsoria:{g:'Fim da atividade ou morte',label:'Aposentadoria compulsória pelo empregador (art. 51, Lei 8.213)',prop:1,multa:.4,saque:1,seguro:0,base:'Lei 8.213/91, art. 51',nota:'A lei garante a indenização trabalhista ao empregado. O aviso não está incluído no cálculo.'},
  nula:{g:'Contrato nulo',label:'Administração pública sem concurso (Súm. 363)',nulo:1,prop:0,multa:0,saque:1,seguro:0,base:'CF, art. 37, §2º; Súm. 363 TST; Lei 8.036/90, art. 19-A',nota:'Só são devidos o saldo de salário e o FGTS, sem multa. Aviso, férias e 13º ficam fora.'}
};
const AVISO_OPTS = {
  emp:[['indenizado','Indenizado'],['trabalhado','Trabalhado (30 dias)'],['dispensado','Liberado a pedido do empregado, com novo emprego (Súm. 276)']],
  ind:[['indenizado','Indenizado']],
  empr:[['trabalhado','Trabalhado'],['naoCumprido','Não cumprido (desconta 30 dias)'],['dispensado','Empregador liberou o cumprimento']],
  metade:[['indenizado','Indenizado (metade)'],['trabalhado','Trabalhado (30 dias)']],
  culpa:[['indenizado','Indenizado (metade)']]
};

const DIA=864e5;
const D=s=>{if(!s)return null;const[a,m,d]=String(s).split('-').map(Number);if(!a||!m||!d)return null;return new Date(Date.UTC(a,m-1,d))};
const addD=(d,n)=>new Date(d.getTime()+n*DIA);
const fimMes=(y,m)=>new Date(Date.UTC(y,m+1,0));
function addM(d,n){const y=d.getUTCFullYear(),m=d.getUTCMonth()+n,dia=d.getUTCDate();const f=fimMes(y,m);return new Date(Date.UTC(f.getUTCFullYear(),f.getUTCMonth(),Math.min(dia,f.getUTCDate())))}
const r2=v=>Math.round((v+Number.EPSILON*Math.sign(v||0))*100)/100;
const dt=d=>d?`${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`:'';
const brl=v=>(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=v=>(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const inter=(a,b,c,d)=>{const i=Math.max(a.getTime(),c.getTime()),f=Math.min(b.getTime(),d.getTime());return f<i?0:Math.round((f-i)/DIA)+1};
function anosCompletos(a,b){let n=b.getUTCFullYear()-a.getUTCFullYear();if(addM(a,12*n)>b)n--;return Math.max(0,n)}
function mesesCompletos(a,b){let n=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();if(addM(a,n)>addD(b,1))n--;return Math.max(0,n)}

function avos13(y,ini,fim){let n=0;for(let m=0;m<12;m++){const a=new Date(Date.UTC(y,m,1)),b=fimMes(y,m);if(inter(a,b,ini,fim)>=15)n++}return Math.min(12,n)}
function diasFerias(f){return f<=5?30:f<=14?24:f<=23?18:f<=32?12:0}

function calcINSS(base,t){let tot=0,ant=0;for(const[l,a]of t.inss){if(base<=ant)break;tot+=(Math.min(base,l)-ant)*a;ant=l}return r2(tot)}
function calcIR(rend,inss,pensao,dep,t,is13){
  if(rend<=0)return 0;
  const legais=inss+pensao+dep*t.dep;
  const ded=is13?legais:Math.max(legais,t.simp||0);
  const base=Math.max(0,rend-ded);
  let imp=0;
  for(const[l,a,d]of t.ir){if(base<=l){imp=base*a-d;break}}
  imp=Math.max(0,imp);
  if(t.reducao){
    let red=0;
    if(rend<=5000)red=312.89;else if(rend<=7350)red=978.62-.133145*rend;
    imp=Math.max(0,imp-red);
  }
  return r2(imp);
}
function calcSeguro(media,t){const s=t.seg;let v;if(media<=s.f1)v=media*.8;else if(media<=s.f2)v=s.base+(media-s.f1)*.5;else v=s.teto;return r2(Math.max(t.sm,Math.min(v,s.teto)))}
function parcelasSeguro(meses,sol){
  if(sol==1)return meses>=24?5:meses>=12?4:0;
  if(sol==2)return meses>=24?5:meses>=12?4:meses>=9?3:0;
  return meses>=24?5:meses>=12?4:meses>=6?3:0;
}

function calcular(s){
  const R={ok:false,linhas:[],alertas:[]};
  const al=(n,t)=>R.alertas.push({n,t});
  const adm=D(s.admissao),sai=D(s.saida),mod=MODS[s.modalidade]||MODS.semJusta;
  R.mod=mod;
  if(!adm||!sai){al('info','Informe o início do trabalho e o último dia trabalhado para ver o cálculo.');return R}
  if(sai<adm){al('erro','O último dia trabalhado está antes do início do trabalho. Corrija as datas.');return R}
  const hist=(s.salarios||[]).filter(x=>x.valor>0).map(x=>({d:D(x.desde)||adm,v:x.valor})).sort((a,b)=>a.d-b.d);
  if(!hist.length){al('info','Informe o salário-base para ver o cálculo.');return R}
  const salEm=d=>{let v=hist[0].v;for(const h of hist)if(h.d<=d)v=h.v;return v};
  const adic=s.adicionais||0,vari=s.variaveis||0;
  const remEm=d=>salEm(d)+adic+vari;
  const salFinal=salEm(sai),rem=remEm(sai);
  const judicial=s.contexto!=='regular'||!!s.soPedidos,vinc=s.contexto==='vinculo';
  const dom=s.categoria==='domestico',aliq=s.categoria==='aprendiz'?.02:.08;
  const ta=tabela(sai.getUTCFullYear()),T=ta.t;
  let Tir=T;
  if(sai.getUTCFullYear()===2025&&sai.getUTCMonth()<4&&!TAB_OVERRIDES[2025])Tir={...T,ir:BASE_TABS[2024].ir,simp:BASE_TABS[2024].simp};
  if(!ta.exato)al('aviso',`Não há tabela de ${sai.getUTCFullYear()}. Foram usados os valores de ${ta.ano}. Atualize em “Tabelas de INSS, IRRF e seguro-desemprego”.`);
  if(salFinal<T.sm&&s.categoria!=='intermitente'&&s.categoria!=='aprendiz')al('aviso',`O salário-base informado está abaixo do salário mínimo de ${ta.ano} (${brl(T.sm)}). Verifique também o piso da categoria.`);
  if(mod.nota)al('info',mod.nota);

  const add=(g,label,memo,legal,v)=>{v=r2(v);if(v)R.linhas.push({g,label,memo,legal,v});return v};

  /* Aviso prévio */
  const anos=anosCompletos(adm,sai),N=Math.min(90,30+3*anos);
  let tipo=s.aviso,diasPag=0,diasProj=0,descAviso=0;
  const opts=mod.aviso?AVISO_OPTS[mod.aviso].map(o=>o[0]):[];
  if(mod.aviso&&!opts.includes(tipo))tipo=opts[0];
  if(mod.aviso==='emp'||mod.aviso==='ind'){
    if(tipo==='indenizado'){diasPag=N;diasProj=N}
    else if(tipo==='trabalhado'){diasPag=N-30;diasProj=N-30}
  }else if(mod.aviso==='empr'){
    if(tipo==='naoCumprido')descAviso=rem;
  }else if(mod.aviso==='metade'){
    if(tipo==='indenizado'){diasPag=N/2;diasProj=Math.round(N/2)}else{diasPag=(N-30)/2;diasProj=Math.round((N-30)/2)}
  }else if(mod.aviso==='culpa'){diasPag=N/2;diasProj=Math.round(N/2)}
  const fim=addD(sai,diasProj);
  R.N=N;R.diasProj=diasProj;R.fim=fim;

  /* Prescrição */
  const aju=judicial?D(s.ajuizamento):null;
  let corte=null;
  if(aju){
    corte=addM(aju,-60);
    const limite=addM(fim,24);
    if(aju>limite)al('erro',`Prescrição bienal: o ajuizamento (${dt(aju)}) é posterior a ${dt(limite)}, 2 anos após o fim do contrato com a projeção do aviso (CF, art. 7º, XXIX; OJ 83 SDI-1). Só a pretensão declaratória de vínculo sobrevive (art. 11, §1º, CLT). Os valores abaixo ficam em risco.`);
    else if(addD(limite,-90)<aju)al('aviso',`Ajuizamento próximo do limite bienal, que é ${dt(limite)}.`);
    if(aju<sai)al('info','O ajuizamento é anterior à saída. Confira as datas, salvo ação com contrato em curso.');
  }
  R.corte=corte;R.aju=aju;
  let prescr13=0,prescrFer=0,prescrFgts=0;

  /* Período sem registro */
  const reg=vinc&&s.formaVinculo==='tardio'?D(s.registro):null;
  if(vinc&&s.formaVinculo==='tardio'&&!reg)al('aviso','Informe a data do registro na CTPS. Sem ela, todo o período é tratado como sem registro.');
  if(reg&&(reg<=adm||reg>sai))al('erro','A data do registro precisa ficar entre o início do trabalho e a saída.');
  const regOk=reg&&reg>adm&&reg<=sai?reg:null;
  const fimSemReg=vinc?(regOk?addD(regOk,-1):sai):null;
  R.fimSemReg=fimSemReg;R.reg=regOk;

  /* Saldo de salário */
  let diasSaldo;
  const mesmoMes=adm.getUTCFullYear()===sai.getUTCFullYear()&&adm.getUTCMonth()===sai.getUTCMonth();
  if(s.saldoDias!==null&&s.saldoDias!==undefined&&s.saldoDias!=='')diasSaldo=s.saldoDias;
  else if(mesmoMes)diasSaldo=Math.min(30,Math.round((sai-adm)/DIA)+1);
  else if(sai.getTime()===fimMes(sai.getUTCFullYear(),sai.getUTCMonth()).getTime())diasSaldo=30;
  else diasSaldo=Math.min(30,sai.getUTCDate());
  const baseSaldo=salFinal+adic;
  const vSaldo=add('verbas','Saldo de salário',`${num(baseSaldo)} ÷ 30 × ${diasSaldo} dias`,'CLT, art. 462',baseSaldo/30*diasSaldo);

  const vAtraso=add('verbas','Salários em atraso',`${s.atrasados||0} × ${num(salFinal+adic)}`,'CLT, art. 459',(s.atrasados||0)*(salFinal+adic));

  /* Aviso */
  let vAviso=0;
  if(diasPag>0){
    let lbl=mod.aviso==='metade'||mod.aviso==='culpa'?'Aviso prévio indenizado (metade)':'Aviso prévio indenizado';
    if(tipo==='trabalhado')lbl='Dias do aviso proporcional além dos 30 trabalhados';
    vAviso=add('verbas',lbl,`${num(rem)} ÷ 30 × ${diasPag} dias (${N} dias: 30 + 3 × ${anos} anos)`,'CLT, art. 487; Lei 12.506/11',rem/30*diasPag);
  }

  /* 13º */
  const anoSai=sai.getUTCFullYear(),anoFim=fim.getUTCFullYear(),anoAdm=adm.getUTCFullYear();
  let v13final=0,v13passados=0;const fgts13=[];
  if(!mod.nulo){
    for(let y=anoAdm;y<anoSai;y++){
      if(!vinc)break;
      const f=fimSemReg<new Date(Date.UTC(y,11,31))?fimSemReg:new Date(Date.UTC(y,11,31));
      if(f<new Date(Date.UTC(y,0,1)))continue;
      const av=avos13(y,adm,f);if(!av)continue;
      const base=remEm(new Date(Date.UTC(y,11,31)));
      const val=base/12*av;
      if(corte&&new Date(Date.UTC(y,11,20))<corte){prescr13+=val;continue}
      v13passados+=add('verbas',`13º salário de ${y}`,`${num(base)} ÷ 12 × ${av} avos`,'Lei 4.090/62',val);
      fgts13.push(val);
    }
    if(mod.prop){
      for(let y=anoSai;y<=anoFim;y++){
        const av=avos13(y,adm,fim);if(!av)continue;
        const val=rem/12*av*mod.prop;
        const extra=mod.prop<1?' × 50%':'';
        v13final+=add('verbas',y===anoSai?'13º salário proporcional':`13º salário proporcional de ${y} (projeção)`,`${num(rem)} ÷ 12 × ${av} avos${extra}${diasProj?', com projeção do aviso':''}`,mod.prop<1?'Lei 4.090/62; Súm. 14 TST':'Lei 4.090/62, art. 3º; Súm. 305 TST',val);
      }
    }
    if(s.anos13>0&&!vinc)v13passados+=add('verbas','13º de anos anteriores não pagos',`${s.anos13} × ${num(rem)}`,'Lei 4.090/62',s.anos13*rem);
  }

  /* Férias */
  let vFerias=0;const per=[];
  if(!mod.nulo){
    let i=0;
    while(addD(addM(adm,12*(i+1)),-1)<=fim){
      const ini=addM(adm,12*i),f=addD(addM(adm,12*(i+1)),-1),conc=addD(addM(adm,12*(i+2)),-1);
      per.push({ini,f,conc,dobro:conc<fim});i++;
    }
    const pend=per.slice(Math.min(per.length,s.feriasGozadas||0));
    const dVenc=diasFerias(s.faltasVenc||0);
    for(const p of pend){
      const simples=rem/30*dVenc,terco=simples/3,tot=p.dobro?(simples+terco)*2:simples+terco;
      if(corte&&p.conc<corte){prescrFer+=tot;continue}
      vFerias+=add('verbas',`Férias ${p.dobro?'em dobro':'vencidas'} + 1/3 (${dt(p.ini)} a ${dt(p.f)})`,`${num(rem)} ÷ 30 × ${dVenc} dias${p.dobro?' × 2':''} + 1/3`,p.dobro?'CLT, art. 137; Súm. 7, 81 e 328 TST':'CLT, arts. 129, 142 e 146; CF, art. 7º, XVII',tot);
    }
    if(mod.prop){
      const ini=addM(adm,12*per.length);let av=0;
      for(let k=0;k<12;k++){const a=addM(ini,k),b=addD(addM(ini,k+1),-1);if(a>fim)break;if(inter(a,b,ini,fim)>=15)av++}
      if(av){
        const dProp=diasFerias(s.faltasProp||0);
        const val=rem/30*dProp/12*av*mod.prop,ter=val/3;
        const extra=mod.prop<1?' × 50%':'';
        vFerias+=add('verbas','Férias proporcionais',`${num(rem)} ÷ 30 × ${dProp} dias ÷ 12 × ${av} avos${extra}${diasProj?', com projeção do aviso':''}`,'CLT, art. 146, par. único; Súm. 171 e 261 TST',val);
        vFerias+=add('verbas','1/3 sobre férias proporcionais',`${num(val)} ÷ 3`,'CF, art. 7º, XVII; Súm. 328 TST',ter);
      }
    }
  }

  /* Outras indenizações */
  const termo=D(s.termo);
  let v479=0;
  if(mod.prazo){
    if(!termo||termo<=sai)al('aviso','Informe o termo final do contrato, posterior à saída, para calcular a indenização pelo período restante.');
    else{
      const rest=Math.round((termo-sai)/DIA),val=rem/30*rest/2;
      if(s.modalidade==='ant479')v479=add('acresc','Indenização do art. 479',`${num(rem)} ÷ 30 × ${rest} dias restantes × 50%`,'CLT, art. 479',val);
      else add('desc','Indenização ao empregador (art. 480)',`${num(rem)} ÷ 30 × ${rest} dias restantes × 50% (limite legal)`,'CLT, art. 480, §1º',val);
    }
  }
  if(s.modalidade==='safra'){
    let m=0,c=adm;while(c<=sai){const n=addD(addM(c,1),-1);if(inter(c,n,adm,sai)>=15)m++;c=addM(c,1)}
    add('acresc','Indenização de safra',`${num(rem)} ÷ 12 × ${m} meses`,'Lei 5.889/73, art. 14',rem/12*m);
  }
  if(s.m477)add('acresc','Multa do art. 477, §8º',`Um salário-base: ${num(salFinal)}`,vinc?'CLT, art. 477, §8º; Súm. 462 TST':'CLT, art. 477, §8º',salFinal);
  if(s.indAdic)add('acresc','Indenização adicional',`Um salário: ${num(salFinal+adic)}`,'Lei 7.238/84, art. 9º; Súm. 182 e 314 TST',salFinal+adic);
  add('acresc','Outras verbas','Valor informado','',s.outrosCred||0);

  /* FGTS */
  const fgtsPeriodo=(ini,fimP,labelCorte)=>{
    let tot=0,pr=0,meses=0;
    /* termina na véspera do período coberto pelo saldo de salário (que pode começar no mês anterior) */
    const lim=diasSaldo>sai.getUTCDate()?addD(sai,-diasSaldo):fimMes(sai.getUTCFullYear(),sai.getUTCMonth()-1);
    const fp=fimP<lim?fimP:lim;
    let y=ini.getUTCFullYear(),m=ini.getUTCMonth();
    while(new Date(Date.UTC(y,m,1))<=fp){
      const a=new Date(Date.UTC(y,m,1)),b=fimMes(y,m),dias=inter(a,b,ini,fp),len=b.getUTCDate();
      const frac=dias>=len?1:Math.min(dias,30)/30;
      const v=remEm(b)*frac*aliq;
      if(labelCorte&&corte&&b<corte)pr+=v;else{tot+=v;meses++}
      m++;if(m>11){m=0;y++}
    }
    return{tot,pr,meses};
  };
  const est13=(ini,f)=>{let t=0;for(let y=ini.getUTCFullYear();y<anoSai;y++){const lim=new Date(Date.UTC(y,11,31));const av=avos13(y,ini,f<lim?f:lim);if(av)t+=remEm(lim)/12*av*aliq}return t};

  let fgtsSemReg=0;
  if(vinc){
    const p=fgtsPeriodo(adm,fimSemReg,true);
    fgtsSemReg=add('fgts',`FGTS do período sem registro (${p.meses} meses)`,`${aliq*100}% sobre a remuneração de cada mês`,'Lei 8.036/90, art. 15; Súm. 362 TST; STF, ARE 709.212',p.tot);
    prescrFgts=p.pr;
    const f13=fgts13.reduce((a,b)=>a+b,0);
    if(f13)fgtsSemReg+=add('fgts','FGTS sobre 13ºs do período',`${aliq*100}% × ${num(f13)}`,'Lei 8.036/90, art. 15',f13*aliq);
  }
  let saldoF=s.saldoFgts,estimado=false;
  if(saldoF===null||saldoF===undefined||saldoF===''){
    if(vinc&&!regOk)saldoF=0;
    else{const ini=regOk||adm;saldoF=fgtsPeriodo(ini,sai,false).tot+est13(ini,sai);estimado=true}
  }
  /* FGTS não depositado nos últimos meses (o saldo informado não os contém; o estimado, sim) */
  const nAtr=Math.max(0,Math.floor(s.fgtsAtraso||0));
  let vFgtsAtr=0,kAtr=0;
  if(nAtr&&!(vinc&&!regOk)){
    const ini=regOk||adm;let y=sai.getUTCFullYear(),m=sai.getUTCMonth()-1;
    while(kAtr<nAtr){if(m<0){m=11;y--}const a=new Date(Date.UTC(y,m,1)),b=fimMes(y,m);if(b<ini)break;const dias=inter(a,b,ini,b),len=b.getUTCDate();vFgtsAtr+=remEm(b)*(dias>=len?1:Math.min(dias,30)/30)*aliq;kAtr++;m--}
    if(estimado)saldoF=Math.max(0,saldoF-vFgtsAtr);
    vFgtsAtr=add('fgts',`FGTS não depositado (${kAtr} ${kAtr>1?'meses':'mês'})`,`${aliq*100}% sobre a remuneração dos ${kAtr>1?kAtr+' últimos meses':'último mês'} antes da saída`,'Lei 8.036/90, arts. 15 e 22; Súm. 461 TST',vFgtsAtr);
  }
  let vFgtsAv=0;
  const baseResc=vSaldo+vAtraso+vAviso+v13final;
  const fgtsResc=add('fgts','FGTS sobre verbas da rescisão',`${aliq*100}% × ${num(baseResc)} (saldo, aviso e 13º)`,'Lei 8.036/90, art. 15; Súm. 305 TST',baseResc*aliq);
  const baseMulta=saldoF+fgtsSemReg+vFgtsAtr+fgtsResc;
  let multa=0;
  if(mod.multa){
    const pct=mod.multa*100;
    if(dom&&!vinc){
      multa=0;R.domInfo=r2(baseMulta*mod.multa);
      al('info',`Doméstico: a indenização compensatória (3,2% ao mês, LC 150, art. 22) já foi depositada. Saque estimado: ${brl(R.domInfo)}.`);
    }else{
      multa=add('fgts',dom?`Indenização compensatória do doméstico (equivale a ${pct}%)`:`Multa de ${pct}% do FGTS`,`${pct}% × ${num(baseMulta)} (${estimado?'saldo estimado':'saldo'} ${num(saldoF)} + depósitos devidos)`,dom?'LC 150/15, art. 22':'Lei 8.036/90, art. 18, §§1º e 2º',baseMulta*mod.multa);
    }
  }else if(dom&&!mod.multa){al('info','Doméstico: os depósitos de 3,2% voltam ao empregador nesta modalidade (LC 150, art. 22, §1º).')}
  if(estimado&&mod.multa)al('aviso',`Saldo de FGTS estimado em ${brl(saldoF)} a partir dos salários. Para precisão, informe o valor do extrato com os saques.`);

  /* Estabilidade */
  let vEstab=0;
  const estFim=D(s.estabFim);
  if(s.estabTipo&&estFim){
    if(estFim<=fim)al('aviso','O fim da estabilidade precisa ser posterior ao fim do contrato (com a projeção do aviso).');
    else{
      /* meses de calendário completos + dias restantes ÷ 30 */
      const ini=addD(fim,1),lim=addD(estFim,1);
      let nm=(estFim.getUTCFullYear()-ini.getUTCFullYear())*12+estFim.getUTCMonth()-ini.getUTCMonth();
      while(addM(ini,nm+1)<=lim)nm++;
      while(nm>0&&addM(ini,nm)>lim)nm--;
      const b0=addM(ini,nm),rd=b0>estFim?0:Math.round((estFim-b0)/DIA)+1,m=nm+rd/30;
      const sal=rem*m,d13=sal/12,fer=sal/12*4/3,fg=(sal+d13)*aliq,mu=fg*(mod.multa||0);
      const leg='Súm. 396 TST';
      vEstab+=add('acresc',`Estabilidade: salários de ${dt(ini)} a ${dt(estFim)}`,`${num(rem)} × ${nm} ${nm===1?'mês':'meses'}${rd?` + ${num(rem)} ÷ 30 × ${rd} dias`:''}`,leg,sal);
      vEstab+=add('acresc','Estabilidade: 13º do período',`${num(sal)} ÷ 12`,leg,d13);
      vEstab+=add('acresc','Estabilidade: férias + 1/3 do período',`${num(sal)} ÷ 12 × 4/3`,leg,fer);
      add('fgts','Estabilidade: FGTS do período',`${aliq*100}% × ${num(sal+d13)}`,leg,fg);
      if(mu)add('fgts','Estabilidade: multa sobre o FGTS do período',`${mod.multa*100}% × ${num(fg)}`,leg,mu);
      R.estFim=estFim;
    }
  }

  /* Verbas avulsas (depois da estabilidade, para a ordem dos pedidos) */
  for(const it of s.itens||[]){
    if(!it||!it.valor)continue;
    const fg=it.g==='fgts',v=add(fg?'fgts':'acresc',it.desc||(fg?'FGTS avulso':'Verba avulsa'),it.calc||'Valor informado','',it.valor);
    if(v){R.linhas[R.linhas.length-1].av=1;if(fg)vFgtsAv+=v}
  }

  /* Multa 467 */
  if(s.m467){
    const b=vSaldo+vAviso+v13final+vFerias+multa;
    add('acresc','Multa do art. 467',`50% × ${num(b)} (saldo, aviso, 13º, férias e multa do FGTS)`,'CLT, art. 467; Súm. 388 TST',b*.5);
    if(vinc)al('aviso','A multa do art. 467 costuma ser afastada quando a própria existência do vínculo é controvertida.');
  }

  /* Seguro-desemprego */
  const meses=mesesCompletos(adm,sai),mAnt=Math.max(0,Math.floor(s.mesesAnt||0)),mSeg=meses+mAnt;
  let parc=0,vParc=0;
  if(mod.seguro){
    if(dom){parc=mSeg>=15?3:0;vParc=T.sm}
    else{parc=parcelasSeguro(mSeg,+s.segSol||1);vParc=calcSeguro(salEm(sai)+adic+vari,T)}
  }
  const totalSeg=r2(parc*vParc);
  R.seguro={parc,vParc,total:totalSeg};
  if(s.soPedidos){parc=0;R.seguro={parc:0,vParc:0,total:0}}
  else if(mod.seguro&&!parc)al('info',`Sem seguro-desemprego: ${mSeg} meses de vínculo${mAnt?` (${meses} neste contrato + ${mAnt} anteriores)`:' (só este contrato)'} não atingem a carência deste pedido.${mAnt?'':' Informe os meses de outros vínculos, se houver.'}`);
  if(mod.seguro&&parc&&mAnt&&!s.soPedidos)al('info',`Seguro-desemprego: carência com ${meses} meses deste contrato + ${mAnt} de vínculos anteriores.`);
  if(s.segInd&&judicial){
    if(parc)add('acresc','Indenização substitutiva do seguro-desemprego',`${parc} parcelas × ${num(vParc)}`,'Súm. 389, II, TST; Lei 7.998/90',totalSeg);
    else al('aviso','A indenização do seguro-desemprego não entrou porque esta modalidade ou o tempo de vínculo não dá direito ao benefício.');
  }

  /* Descontos */
  const pens=s.pensao||0;
  if(s.descTrib!==false){
    const tribMes=vSaldo+vAtraso;
    const inssM=calcINSS(tribMes,T);
    add('desc','INSS sobre saldo de salário',`Tabela progressiva ${ta.ano} sobre ${num(tribMes)}`,'Lei 8.212/91, art. 28; Súm. 368 TST',inssM);
    const irM=calcIR(tribMes,inssM,pens,s.dependentes||0,Tir,false);
    add('desc','IRRF sobre saldo de salário',`Base ${num(tribMes)}, com a dedução mais favorável${T.reducao?' e o redutor da Lei 15.270/25':''}`,'Lei 7.713/88; Lei 15.270/25',irM);
    const b13=v13final;
    const inss13=calcINSS(b13,T);
    add('desc','INSS sobre 13º',`Tabela progressiva ${ta.ano} sobre ${num(b13)}`,'Lei 8.212/91, art. 28, §7º',inss13);
    add('desc','IRRF sobre 13º',`Tributação exclusiva sobre ${num(b13)}`,'Lei 7.713/88, art. 26',calcIR(b13,inss13,0,s.dependentes||0,Tir,true));
    if(vinc)al('info','INSS e IRRF de 13ºs e meses anteriores não foram descontados: a apuração é mês a mês, com as tabelas de cada competência (Súm. 368 TST). Cabe ao empregador a cota patronal do período.');
  }
  if(descAviso)add('desc','Aviso prévio não cumprido',`30 dias × ${num(rem)} ÷ 30`,'CLT, art. 487, §2º',descAviso);
  add('desc','Adiantamento de 13º','Valor informado','Lei 4.749/65',s.adiant13||0);
  add('desc','Pensão alimentícia','Valor informado','',pens);
  add('desc','Outros descontos','Valor informado','CLT, art. 462; art. 477, §5º',s.outrosDesc||0);
  if(judicial)add('desc','Valores já pagos','Compensação informada','CLT, art. 767; Súm. 18 TST',s.pagos||0);

  /* Alertas do contexto */
  if(prescr13+prescrFer+prescrFgts>0.004){
    al('aviso',`Prescrição quinquenal (corte em ${dt(corte)}): ficaram fora ${brl(prescr13)} de 13º, ${brl(prescrFer)} de férias e ${brl(prescrFgts)} de FGTS (CF, art. 7º, XXIX; CLT, art. 149; Súm. 308 e 362 TST).`);
  }
  if(vinc){
    const F=s.formaVinculo;
    if(F==='pj'||F==='autonomo')al('aviso','Pejotização e contratação civil: confira o estado atual do Tema 1.389 da repercussão geral do STF, que tratou de competência, licitude e ônus da prova, inclusive com ordem de suspensão nacional.');
    if(F==='estagio')al('info','Estágio fora da Lei 11.788/08 gera vínculo direto (art. 3º, §2º, e art. 15). Bolsa recebida entra como salário pago.');
    if(F==='cooperativa')al('info','O art. 442, par. único, não protege a cooperativa usada para fraude (CLT, art. 9º). Avalie Súm. 331 TST e o tomador.');
    if(F==='diarista')al('info','Doméstica: há vínculo a partir de mais de 2 dias por semana (LC 150, art. 1º). Ajuste a categoria para Doméstico se for o caso.');
    if(F==='publico'&&!mod.nulo)al('aviso','Sem concurso, o contrato com a administração é nulo. Selecione a modalidade “Administração pública sem concurso” (Súm. 363 TST).');
    if(F==='pj'||F==='autonomo'||F==='cooperativa')al('info','Valores recebidos como PJ ou autônomo são a própria remuneração. Use o total mensal real como salário. Não se compensam, em regra, com as verbas.');
    if(!aju)al('info','Sem data de ajuizamento, nenhum corte de prescrição foi aplicado.');
  }
  if(s.contexto==='reversao')al('info',s.revertido==='pedido'?'Reversão de pedido de demissão: exige prova de vício ou de falta grave do empregador (art. 483). Informe em “Valores já pagos” o que foi quitado no TRCT.':'Reversão de justa causa: o ônus é do empregador (CLT, art. 818, II). Informe em “Valores já pagos” o que foi quitado no TRCT.');
  if(s.categoria==='intermitente')al('info','Intermitente: use a média dos últimos 12 meses como salário. Férias + 1/3 e 13º pagos a cada convocação devem ser informados como já quitados (art. 452-A, §6º).');
  if(s.categoria==='rural')al('info','Rural: confira adicional noturno de 25% e descontos de moradia e alimentação (Lei 5.889/73, arts. 7º e 9º).');
  if(mod.saque&&!dom&&(mod.multa>0)&&!s.soPedidos)al('info','Quem optou pelo saque-aniversário só saca a multa na rescisão. O saldo fica retido (Lei 8.036/90, art. 20-D).');

  /* Rescisão já paga: ficam só os pedidos (estabilidade, multas e verbas avulsas) */
  if(s.soPedidos){
    const RX=/^(Saldo de salário|Aviso prévio|Dias do aviso|13º salário (proporcional|de )|Férias (proporcionais|vencidas|em dobro)|1\/3 sobre férias|FGTS sobre verbas da rescisão|FGTS do período sem registro|FGTS sobre 13ºs do período|Multa de \d+% do FGTS|Indenização compensatória|INSS sobre|IRRF sobre)/;
    R.linhas=R.linhas.filter(l=>l.av||!RX.test(l.label));
    R.soPed=true;
    al('info','Cálculo só dos pedidos: as verbas automáticas (saldo, aviso, 13º, férias e FGTS) ficaram de fora; o que for devido entra como verba avulsa.');
  }

  /* Totais */
  const soma=g=>R.linhas.filter(l=>l.g===g).reduce((a,l)=>a+l.v,0);
  const verbas=r2(soma('verbas')),acresc=r2(soma('acresc')),desc=r2(soma('desc')),fgts=r2(soma('fgts'));
  const liquido=r2(verbas+acresc-desc);
  const bruto=r2(verbas+acresc+fgts);
  const total=r2(liquido+fgts);
  /* Correção e honorários incidem antes de INSS e IRRF do empregado (OJ 348 SDI-1) */
  const tributos=r2(R.linhas.filter(l=>l.g==='desc'&&/^(INSS|IRRF) /.test(l.label)).reduce((a,l)=>a+l.v,0));
  const baseCond=r2(total+tributos);
  let corr=0,hon=0;
  if(judicial){corr=r2(baseCond*((s.corrPct||0)/100));hon=r2((baseCond+corr)*((s.honPct||0)/100))}
  const hoje=tabela(new Date().getUTCFullYear()).t;
  let rito='Ordinário';
  if(bruto<=2*hoje.sm)rito='Alçada (Lei 5.584/70)';else if(bruto<=40*hoje.sm)rito='Sumaríssimo';
  const saqueBase=saldoF+fgtsSemReg+vFgtsAtr+fgtsResc+vFgtsAv;
  const saque=s.soPedidos?0:mod.saque?r2(saqueBase*mod.saque+multa):r2(multa);
  Object.assign(R,{ok:true,verbas,acresc,desc,fgts,liquido,bruto,total,tributos,baseCond,corr,hon,totalCond:r2(baseCond+corr+hon),rito,saque,saldoF:r2(saldoF),estimado,rem,N,anos,judicial,vinc,meses,ctx:s.contexto,tipo});
  return R;
}
