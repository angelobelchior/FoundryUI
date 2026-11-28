# Comparação com distrações — 28 de novembro de 2026

## Configuração

Quatro documentos fictícios, incluindo `distracoes.md`, produziram 17 chunks. As mesmas oito perguntas, documentos e modelos foram usados nas duas execuções: Qwen3 Embedding 8B `qwen3-embedding-8b-generic-gpu:1` e Gemma 4 E2B `gemma-4-e2b-it-generic-gpu:3`, com SQLite em memória, sem limiar de similaridade. O ranking original usava MMR desde a segunda posição; o novo preserva os dois primeiros por similaridade cosseno e diversifica o restante. Na segunda execução, o prompt também foi alterado para pedir português, atribuição correta e citações individuais.

As buscas foram executadas com k=3 e k=5. A geração foi executada uma vez por pergunta, com k=5. O caso sem evidência positiva fica fora dos denominadores de recuperação. As respostas foram revisadas manualmente; não há juiz automático de fundamentação. Os resultados completos das duas execuções estão em [antes-ampliado.jsonl](antes-ampliado.jsonl) e [depois-ampliado.jsonl](depois-ampliado.jsonl). Os caminhos das fontes foram reduzidos aos nomes dos arquivos ao salvar os registros.

## Recuperação

| Medida | Antes | Depois |
| --- | --- | --- |
| Evidências encontradas em k=3 | 7/8 | 8/8 |
| Perguntas com todas as evidências em k=3 | 6/7 | 7/7 |
| Evidências encontradas em k=5 | 8/8 | 8/8 |
| Perguntas com todas as evidências em k=5 | 7/7 | 7/7 |

Na pergunta de síntese, o currículo ficou em primeiro antes e depois. O perfil passou da quarta para a segunda posição: tinha similaridade 0,568, contra 0,570 do primeiro resultado, mas antes era ultrapassado por trechos menos similares na diversificação. Em compensação, no caso Redis o trecho de experiência caiu da segunda para a terceira posição em k=3. A busca por emprego ainda colocou um perfil de outra pessoa em primeiro e o perfil correto em segundo. Esses resultados não demonstram que a alteração melhora todo corpus; mostram o efeito neste conjunto pequeno.

## Respostas e limitações

- Antes, a síntese omitiu Azure e escreveu “C” em vez de C# em partes da resposta. Depois, incluiu Azure e C#, mas gerou citações malformadas `[4.1]` e `[5)` e tratou uma formação de forma imprecisa. O prompt não resolveu sozinho o problema.
- A pergunta de Azure passou a ter uma resposta curta com a fonte correta; antes, incluía uma atribuição adicional cuja citação não a sustentava.
- A pergunta sobre Redis teve uma citação malformada antes; depois, a resposta identificou o uso como cache com a fonte de experiência.
- Em ambas as execuções, os casos de certificação ausente, Kubernetes e React Native não atribuíram falsamente a experiência à pessoa.
- Antes, as respostas usavam cabeçalhos em inglês apesar das perguntas em português; depois, as respostas registradas ficaram em português.

Após essas duas medições, foi adicionada uma verificação de sintaxe e intervalo das citações e uma tentativa adicional se elas forem inválidas. Essa validação não verifica se uma fonte realmente sustenta uma afirmação. Os resultados em `depois-ampliado.jsonl` antecedem a validação e preservam os erros observados; não devem ser interpretados como teste dessa última alteração.

## Execução final

Após adicionar a expansão do início dos arquivos e corrigir a tentativa de reparo das citações, os oito casos foram repetidos com a mesma configuração; os resultados estão em [final-ampliado.jsonl](final-ampliado.jsonl). A cobertura do ranking permaneceu em **8/8 evidências em k=3 e k=5**. A síntese incluiu .NET, C# e Azure, distinguiu o curso de Kubernetes como curso e apresentou referências sintaticamente válidas. Emprego, Azure, paráfrase, ausência de certificação, Kubernetes e atribuição de React Native também responderam aos critérios principais.

O caso Redis continua com uma falha de fundamentação: a resposta cita um trecho que descreve um serviço de pagamentos, mas não atribui o desenvolvimento anterior a Marina. O currículo com essa atribuição estava no contexto, porém não foi a fonte citada. Assim, sete dos oito casos atenderam aos critérios principais nesta revisão; a validade sintática da referência não deve ser confundida com suporte factual. São apenas oito perguntas e uma execução de cada resposta, sem conclusão sobre confiabilidade geral.

## Como reproduzir

Em `src-tauri`, rode `cargo test --lib rag_fixture_baseline -- --ignored --nocapture`. Requer os modelos mencionados e o runtime local. O teste imprime resultados para os dois valores de k, mas não julga a qualidade factual: a revisão humana das respostas e citações continua necessária.

## Verificação privada na collection real

Foi repetida localmente apenas a pergunta de tecnologias do usuário, com o banco original aberto somente para leitura e seus trechos e vetores copiados para SQLite em memória. Nenhum conteúdo pessoal nem resposta integral foi incluído neste arquivo.

Com k=3 e k=5, os resultados vetoriais principais não incluíram o trecho do currículo que menciona Azure. Ao acrescentar ao contexto os trechos imediatamente seguintes dos mesmos arquivos e páginas, as evidências de .NET/C# e Azure passaram a estar disponíveis para a geração. Com a versão final do prompt, a resposta mencionou .NET e C# com citação válida, mas omitiu Azure e ainda tratou cursos como tecnologias relevantes. Uma execução anterior citou números válidos para afirmações que os trechos correspondentes não sustentavam. A validação de sintaxe de citações não detecta esse tipo de erro factual.

Essa é uma observação de uma pergunta, não uma avaliação abrangente da collection pessoal nem evidência de que a resposta esteja resolvida. Ela mostra que, para este caso, a geração continuou sendo um gargalo mesmo com as evidências disponíveis. O ensaio privado antecedeu o ajuste final que restringiu a expansão ao primeiro trecho de cada arquivo e incluiu a resposta anterior na tentativa de reparo; essas últimas mudanças não foram reexecutadas na collection real.
