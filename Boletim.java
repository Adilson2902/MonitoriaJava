import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Scanner;

/** Exercício de monitoria sobre modelagem, validação de entrada e agregação de notas. */
public final class Boletim {
    private static final Locale BR = Locale.forLanguageTag("pt-BR");

    record Aluno(String nome, int nota1, int nota2) {
        Aluno {
            nome = nome.strip();
            if (nome.isEmpty() || nome.length() > 80)
                throw new IllegalArgumentException("Informe um nome de 1 a 80 caracteres.");
            if (nota1 < 0 || nota1 > 1000 || nota2 < 0 || nota2 > 1000)
                throw new IllegalArgumentException("Cada nota deve estar entre 0 e 10.");
        }

        // Notas em centésimos. A soma inteira evita arredondamento no limiar da aprovação.
        double media() { return (nota1 + nota2) / 200.0; }

        String resultado() {
            if (nota1 + nota2 >= 1400) return "Aprovado";
            if (nota1 + nota2 >= 800) return "Recuperação";
            return "Reprovado";
        }
    }

    static int nota(String texto) {
        String valor = texto.strip().replace(',', '.');
        if (!valor.matches("[0-9]{1,2}(\\.[0-9]{1,2})?"))
            throw new IllegalArgumentException("Use uma nota de 0 a 10 com até duas casas decimais.");
        return new BigDecimal(valor).movePointRight(2).intValueExact();
    }

    static Aluno lerAluno(String linha) {
        String[] campos = linha.split(";", -1);
        if (campos.length != 3) throw new IllegalArgumentException("Use nome;nota1;nota2.");
        return new Aluno(campos[0], nota(campos[1]), nota(campos[2]));
    }

    static String relatorio(List<Aluno> turma) {
        if (turma.isEmpty()) return "Nenhum aluno cadastrado.";
        StringBuilder saida = new StringBuilder("Aluno | Média | Situação\n");
        turma.stream()
                .sorted(Comparator.comparingDouble(Aluno::media).reversed()
                        .thenComparing(Aluno::nome, String.CASE_INSENSITIVE_ORDER))
                .forEach(a -> saida.append(String.format(BR, "%s | %.3f | %s%n",
                        a.nome(), a.media(), a.resultado())));
        double media = turma.stream().mapToDouble(Aluno::media).average().orElseThrow();
        long aprovados = turma.stream().filter(a -> a.resultado().equals("Aprovado")).count();
        long recuperacao = turma.stream().filter(a -> a.resultado().equals("Recuperação")).count();
        double[] notas = turma.stream().mapToDouble(Aluno::media).sorted().toArray();
        int meio = notas.length / 2;
        double mediana = (notas[meio] + notas[(notas.length - 1) / 2]) / 2;
        return saida.append(String.format(BR,
                "Média da turma %.3f | Aprovados %d de %d%n"
                + "Recuperação %d | Reprovados %d%n"
                + "Mínima %.3f | Mediana %.4f | Máxima %.3f",
                media, aprovados, turma.size(), recuperacao, turma.size() - aprovados - recuperacao,
                notas[0], mediana, notas[notas.length - 1])).toString();
    }

    static void verificar(boolean condicao, String caso) {
        if (!condicao) throw new AssertionError(caso);
    }

    static void testar() {
        Aluno ana = lerAluno(" Ana ;6,5;7.50");
        verificar(ana.nome().equals("Ana") && ana.media() == 7, "nome e média");
        verificar(ana.resultado().equals("Aprovado"), "limite 7");
        verificar(lerAluno("Bia;4;4").resultado().equals("Recuperação"), "limite 4");
        verificar(lerAluno("Ivo;7;6.99").resultado().equals("Recuperação"), "média 6,995");
        verificar(lerAluno("Ivo;2;5.99").resultado().equals("Reprovado"), "média 3,995");
        verificar(relatorio(List.of()).contains("Nenhum"), "turma vazia");
        String resumo = relatorio(List.of(ana, lerAluno("Lia;10;9")));
        verificar(resumo.indexOf("Lia") < resumo.indexOf("Ana") && resumo.contains("8,250"), "ordem");
        for (String s : List.of(";8;8", "Ana;11;5", "Ana;2;3,456", "B;1", "B;-1;0")) {
            try {
                lerAluno(s);
                throw new AssertionError("Entrada inválida aceita: " + s);
            } catch (IllegalArgumentException esperado) { /* rejeição esperada */ }
        }
        verificar(resumo.contains("Mediana 8,2500"), "mediana par");
        String misto = relatorio(List.of(ana, lerAluno("Ivo;4;5"), lerAluno("Lia;1;1")));
        verificar(misto.contains("Recuperação 1 | Reprovados 1"), "situações");
        verificar(misto.contains("Mínima 1,000 | Mediana 4,5000 | Máxima 7,000"), "extremos");
        verificar(relatorio(List.of(ana)).contains("Mediana 7,0000"), "turma unitária");
        verificar(relatorio(List.of(ana, lerAluno("Bia;7;6,99"))).contains("Mediana 6,9975"),
                "quatro casas na mediana");
        System.out.println("17 verificações concluídas.");
    }

    public static void main(String[] args) {
        if (args.length == 1 && args[0].equals("--test")) { testar(); return; }
        if (args.length == 1 && args[0].equals("--demo")) {
            System.out.println(relatorio(List.of(lerAluno("Ana;8;9"), lerAluno("Ivo;5;6"), lerAluno("Lia;2;4"))));
            return;
        }
        if (args.length > 0) { System.err.println("Uso: java Boletim.java [--demo | --test]"); return; }
        List<Aluno> turma = new ArrayList<>();
        System.out.println("Informe um aluno por linha no formato nome;nota1;nota2.");
        System.out.println("Exemplo: Ana;7,5;8. Linha vazia ou fim da entrada encerra.");
        try (Scanner entrada = new Scanner(System.in)) {
            while (entrada.hasNextLine()) {
                String linha = entrada.nextLine();
                if (linha.isBlank()) break;
                try {
                    turma.add(lerAluno(linha));
                } catch (IllegalArgumentException e) {
                    System.err.println("Linha ignorada. " + e.getMessage());
                }
            }
        }
        System.out.println(relatorio(turma));
    }
}
