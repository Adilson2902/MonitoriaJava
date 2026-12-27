const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./recuperacao.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("limiares, recuperação e matrícula independente",()=>{
  const r=run("A;7;7\nA;3;5;10\nB;2;4;10");
  assert.equal(r.metrics.Recuperados,1);assert.equal(r.metrics.Aprovados,2);
  assert.equal(r.rows.at(-1)[7],3);
});
test("peso fracionário e meta inviável",()=>{
  const r=run("Aluno;6.99;7",{weight:1,mode:"Ocultar"});
  assert.equal(r.rows[0][5],7.01);assert.equal(r.rows[0][0],"Matrícula 1");
  assert.equal(run("X;4;4",{pass:8}).metrics["Metas inviáveis"],1);
  assert.throws(()=>run("Y;7;10.1"));
});
