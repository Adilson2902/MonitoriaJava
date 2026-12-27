# Boletim de turma em Java

Exercício de monitoria para praticar registros imutáveis, leitura de linhas, validação, ordenação e agregação com streams. O programa gera um boletim em ordem decrescente de média e informa a média da turma e o número de aprovados.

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
