# Avaliação do RAG

Este conjunto usa dados fictícios. Ele separa falhas de recuperação de falhas de geração e não exige acesso à collection pessoal do usuário. Os quatro arquivos em `fixtures/` devem ser importados em uma collection de teste, usando o mesmo modelo e a mesma configuração que se deseja avaliar. Aguarde a indexação concluir antes de perguntar.

Os casos e seus critérios estão em `casos.json`. Os trechos em `evidence` são âncoras para localizar a informação na fonte, não textos que precisam coincidir exatamente com um chunk: a divisão em chunks pode mudar entre versões. Uma âncora é recuperada quando um trecho apresentado pela busca vem da fonte indicada e contém a informação correspondente. Não substitua a verificação semântica por busca de palavras na implementação do produto.

## Como executar

1. Crie uma collection de teste e importe `perfil.md`, `curriculo.md`, `notas.md` e `distracoes.md`.
2. Registre versão do aplicativo, modelo de embeddings, modelo de resposta, tamanho da collection, número de resultados e limiar de similaridade. Use a mesma configuração ao comparar versões.
3. Para cada pergunta em `casos.json`, use **Explorar trechos** e registre as fontes e os trechos recuperados, na ordem exibida. Para cada âncora esperada, anote se foi encontrada entre os primeiros *k* resultados. O caso `ausente` não possui âncoras positivas e deve ser avaliado pela resposta, não contado como recuperação bem-sucedida.
4. Use **Perguntar** com a mesma pergunta e registre a resposta, as citações e os trechos associados. Avalie cada expectativa e exemplo de falha em `casos.json` como passou, falhou ou inconclusivo. Confira se cada afirmação relevante é sustentada pelo trecho efetivamente citado.
5. Repita as perguntas de síntese pelo menos três vezes com a mesma configuração e registre cada execução. A resposta gerada pode variar; não escolha apenas a melhor. Se mudar a configuração, registre uma nova série.

O aplicativo atual não exporta esses resultados automaticamente. Esta avaliação é um protocolo manual reproduzível e um conjunto de dados versionado; não representa um benchmark automático nem comprova a qualidade de um modelo até ser executada.

Também existe uma execução de diagnóstico pelo backend, com SQLite em memória e os modelos locais `qwen3-embedding-8b` e `gemma-4-e2b-it`. A partir de `src-tauri`, execute `cargo test --lib rag_fixture_baseline -- --ignored --nocapture`. Ela imprime perguntas e trechos para k=3 e k=5, além de respostas para k=5; o teste só verifica execução, não avalia automaticamente a correção semântica. Requer Foundry Local, os dois modelos em cache e recursos para carregá-los. A comparação com distrações está em [comparacao-ampliada-2026-11-28.md](comparacao-ampliada-2026-11-28.md); a [primeira linha de base](linha-de-base-2026-11-28.md) usou apenas três arquivos.

## Indicadores

- **Cobertura de evidências em k:** âncoras encontradas nos primeiros k resultados divididas pelo total de âncoras esperadas dos casos aplicáveis. Relate também os valores por pergunta; a média pode esconder uma pergunta totalmente malsucedida.
- **Perguntas com todas as evidências:** quantidade de perguntas aplicáveis nas quais todas as âncoras esperadas foram encontradas nos primeiros k, dividida pelo número de perguntas aplicáveis.
- **Resposta fundamentada:** para cada execução, registre se as afirmações relevantes são sustentadas pelas citações, se faltam fatos essenciais e se existem afirmações inventadas. A validade de uma citação exige ler a fonte, não apenas conferir se o número existe.
- **Abstenção:** nos casos sem evidência suficiente, registre se a resposta reconhece a limitação sem inventar fatos.

Não existe um limiar universal de similaridade ou uma nota de aprovação pré-definida aqui. Estabeleça uma linha de base, compare com a mesma collection, modelos e k, e revise os resultados antes de concluir que houve melhora.

## Registro sugerido

| Caso | Evidências encontradas / esperadas | Posições e fontes | Resposta fundamentada? | Erros ou omissões | Execução |
| --- | --- | --- | --- | --- | --- |
| sintese_tecnologias |  |  |  |  | 1 |

Para comparar com a collection real, crie um conjunto privado equivalente fora do repositório, com expectativas verificadas nos seus documentos. Não copie arquivos, caminhos pessoais ou respostas privadas para os fixtures públicos sem revisar seu conteúdo.

O teste ignorado `rag_real_collection_probe` aceita `RAG_REAL_DB`, `RAG_REAL_CORPUS` e `RAG_REAL_QUERY`. Ele lê o banco original com acesso somente de leitura, reconstrói os documentos e vetores em SQLite em memória e executa a busca e a resposta. **Sua saída contém documentos e respostas privados:** não salve essa saída no repositório nem em logs compartilhados. Ele não substitui a revisão manual das fontes e respostas.
