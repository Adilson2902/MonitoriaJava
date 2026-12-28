# Boletim de turma em Java

Exercício de monitoria para praticar registros imutáveis, leitura de linhas, validação, ordenação e agregação com streams. O programa gera um boletim em ordem decrescente de média e informa a média da turma e o número de aprovados.

## Resumo da turma

O rodapé mostra a quantidade em cada situação, as médias mínima e máxima e a mediana. Para uma turma com número par de alunos, a mediana usa os dois valores centrais e preserva quatro casas decimais. A classificação continua a usar as notas originais.

## Execução

Use um JDK 17 ou superior. Dentro desta pasta, execute um dos comandos abaixo.

```sh
java Boletim.java --demo
java Boletim.java
java Boletim.java --test
```

O modo interativo aceita um aluno por linha. Finalize com uma linha vazia ou fim da entrada.

```text
Ana;7,5;8
Luiz;3;5
Bia;2;4
```

Ana fica com média 7,750 e passa. Luiz fica com 4,000 e vai para recuperação. Bia fica com 3,000 e reprova. As regras são ilustrativas.

## Regras e limites

- São duas notas de mesmo peso entre 0 e 10, com até duas casas decimais. Ponto e vírgula separam campos. As notas aceitam vírgula ou ponto decimal.
- O código compara a soma em centésimos antes de formatar. A média mínima para aprovação é 7 e para recuperação é 4.
- Cada linha válida representa uma matrícula independente, inclusive quando o nome se repete. Linhas inválidas produzem um aviso e não entram no cálculo.
- Os dados ficam apenas na memória. O programa não gerencia presença, notas adicionais ou turmas persistentes.

O modo `--test` verifica limites, arredondamento, ordenação e entradas inválidas sem dependências externas. Uma falha encerra a execução com erro.

## Planejador de recuperação

Simule pesos de avaliações e veja o efeito de uma prova de recuperação sobre a turma.

Baixe o repositório e abra [o painel local](recuperacao/index.html) no navegador. O exemplo já vem preenchido. Use nome;nota1;nota2 e, opcionalmente, uma quarta coluna para a recuperação. Notas de 0 a 10 com até duas casas decimais. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Até 500 matrículas. Para quem está em recuperação, vale a maior entre a média inicial e a média simples dela com a prova extra. As regras são didáticas. Nomes iguais permanecem independentes. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test recuperacao/recuperacao.test.cjs`.
