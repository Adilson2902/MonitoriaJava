// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "recuperacao",
    "example": "Ana;7,5;8\nLuiz;3;5;10\nBia;2;4\nLeo;6;6,5\nSol;8;9",
    "params": [
      [
        "weight",
        "Peso da 1ª (%)",
        50,
        0,
        100,
        1
      ],
      [
        "pass",
        "Aprovação",
        7,
        0,
        10,
        0.01
      ],
      [
        "recover",
        "Recuperação",
        4,
        0,
        10,
        0.01
      ],
      [
        "mode",
        "Nomes",
        "Mostrar",
        [
          "Mostrar",
          "Ocultar"
        ]
      ]
    ],
    "measure": 3,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const sum = list => list.reduce((n,x) => n+x, 0);
  const mean = list => list.length ? sum(list) / list.length : 0;
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  function fields(line,n,i) {
    const parts=line.split(";").map(x=>x.trim());
    check(parts.length===n && parts.every(Boolean),"Confira os "+n+" campos da linha "+(i+1)+".");
    return parts;
  }
  const pct = (n,d)=>d ? round(n*100/d) : 0;

  function compute(input, p) {
    function grade(s) {
      check(/^\d+(?:[.,]\d{1,2})?$/.test(String(s)),"Use notas com até duas casas decimais.");
      return Math.round(number(s,0,10)*100);
    }
    const pass=grade(p.pass)*100, low=grade(p.recover)*100;
    check(low<=pass,"O limite de recuperação deve ser menor ou igual ao de aprovação.");
    let before=0, after=0, pending=0, impossible=0;
    const rows=lines(input).map((line,i)=>{
      const n=line.split(";").length;
      check(n===3||n===4,"Confira as colunas da linha "+(i+1)+".");
      const [name,x,y,z]=fields(line,n,i);
      const a=grade(x), b=grade(y), extra=z===undefined?null:grade(z);
      const base=a*p.weight+b*(100-p.weight);
      const allowed=base>=low&&base<pass;
      const target=Math.ceil((pass*2-base)/100);
      let final=base*2;
      if(base>=pass) before++;
      if(allowed&&extra!==null) final=Math.max(final,base+extra*100);
      const approved=final>=pass*2;
      if(approved) after++;
      if(allowed&&extra===null) pending++;
      if(allowed&&target>1000) impossible++;
      return [p.mode==="Ocultar"?"Matrícula "+(i+1):name,a/100,b/100,base/10000,(b-a)/100,
        allowed?(target>1000?"Inviável":target/100):"—",extra===null?"—":allowed?extra/100:"Fora da regra",
        final/20000,approved?"Aprovado":allowed&&extra===null?"Recuperação":"Reprovado",i+1];
    }).sort((a,b)=>b[7]-a[7]);
    return {metrics:{"Aprovados":after,"Antes":before,"Recuperados":after-before,"Pendentes":pending,
      "Metas inviáveis":impossible,"Média final":round(mean(rows.map(x=>x[7])))},
      cols:["Aluno","N1","N2","Média inicial","Evolução","Precisa de","Prova extra","Média final","Resultado","Linha"],rows,
      note:"Aproveitamento atual de "+pct(after,rows.length)+"%. A meta arredonda para cima no centésimo para evitar indicar uma nota insuficiente."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
