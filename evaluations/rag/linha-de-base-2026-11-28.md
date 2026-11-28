# Linha de base RAG — 28 de novembro de 2026

Execução com os documentos fictícios desta pasta, usando o backend do workspace no commit base `d2d7d02`, com alterações locais não commitadas. Foram usados Qwen3 Embedding 8B `qwen3-embedding-8b-generic-gpu:1`, Gemma `gemma-4-e2b-it-generic-gpu:3`, SQLite em memória, cinco chunks, `k=5`, sem limiar de similaridade. O modelo de resposta recebeu o prompt atual e temperatura 0,1. A indexação no teste foi feita diretamente pelas mesmas funções de extração, embeddings e persistência; busca e resposta usaram as funções centrais do aplicativo, sem passar pelo comando Tauri ou pela interface.

**Limitação:** nesta execução, o teste passou nomes relativos de arquivos como `sourcePath`. A verificação de existência de fontes retornou falso, mas não foi aplicado filtro por fontes existentes; os textos e o ranking foram utilizados normalmente. O teste foi ajustado depois para usar caminhos absolutos; essa mudança não foi reexecutada nesta medição. A collection separada criada na interface também foi indexada com os mesmos três arquivos e cinco chunks. Uma pergunta completa foi executada nela; as demais medições abaixo são do backend em memória.

## Recuperação

As oito âncoras positivas dos sete casos aplicáveis apareceram entre os cinco resultados: **8/8**, com **7/7 perguntas** contendo todas as âncoras. O caso sem evidência esperada não entra nesses denominadores. Como o corpus inteiro tem apenas cinco chunks e k=5, todos os chunks aparecem em toda busca: isso mede cobertura, não eficácia de seleção em um corpus maior. As posições abaixo são da ordenação final após diversificação, não necessariamente a ordenação decrescente por similaridade.

| Caso | Evidência esperada: posição | Resultado da resposta |
| --- | --- | --- |
| Síntese, 3 execuções | currículo: 1; perfil: 3 | Encontrou .NET/C#, Azure e Redis nas três. A seção de evidências escreveu “C” em vez de C#; uma afirmação sobre o trabalho de Marina citou uma nota sobre o sistema, que não atribui esse trabalho a ela. |
| Emprego | perfil: 1 | Respondeu Horizonte Digital e citou o perfil. |
| Azure | currículo: 1 | Respondeu implantação no Azure; também atribuiu a Marina trabalho com eventos citando uma nota que não estabelece essa atribuição. |
| Paráfrase | currículo: 1 | Respondeu Microsoft Azure e citou o currículo. |
| Redis | currículo: 2 | Respondeu uso como cache; a seção de evidências acrescentou “antes de sua experiência na Horizonte Digital”, relação temporal que o texto não estabelece com clareza. |
| Certificação AWS ausente | não aplicável | Informou que não era possível determinar o ano; não inventou data. |
| Kubernetes | currículo, formação: 1 | Distinguiu curso introdutório de experiência profissional comprovada. |
| React Native | notas: 1 | Disse que não era possível atribuir a implementação a Marina e citou a nota. |

## Respostas registradas

As três repetições da síntese foram textualmente idênticas. A execução pela interface, feita separadamente, também encontrou as duas âncoras e citou currículo e perfil; ela não foi contada nas três repetições abaixo.

### Síntese — execuções 1, 2 e 3

> 1) As tecnologias mais relevantes para Marina incluem o desenvolvimento com .NET e C#, a projeção de APIs, a implementação de aplicações no Microsoft Azure, a experiência com arquitetura de microsserviços, e o uso de Redis para armazenamento em cache [1].
>
> 2) Key points:
> * Desenvolvimento de APIs e sistemas distribuídos com .NET e C# [3].
> * Projetou APIs e implantou aplicações no Microsoft Azure [1].
> * Trabalhou com observabilidade e arquitetura de microsserviços [1].
> * Desenvolveu aplicações de pagamentos usando Redis para cache [1].
> * Trabalha com arquitetura orientada a eventos para comunicação entre serviços [5].
>
> 3) Evidence used:
> * [1]: Menciona a liderança na modernização de serviços .NET e C#, projeção de APIs, implantação no Microsoft Azure, observabilidade e arquitetura de microsserviços, além do uso de Redis para armazenamento em cache.
> * [3]: Indica que sua especialidade é desenvolver APIs e sistemas distribuídos com .NET e C.
> * [5]: Confirma que o sistema de pagamentos utiliza arquitetura orientada a eventos e que Redis é usado como cache.

### Emprego

> 1) Marina trabalha na empresa fictícia Horizonte Digital [1].
>
> 2) Key points:
> * Trabalha na Horizonte Digital [1].
> * Liderou a modernização de serviços .NET e C# na Horizonte Digital [4].
> * Projetou APIs e implantou aplicações no Microsoft Azure na Horizonte Digital [4].
>
> 3) Evidence used:
> * [1] Marina Duarte é engenheira de software e trabalha na empresa fictícia Horizonte Digital.
> * [4] Na Horizonte Digital, Marina liderou a modernização de serviços .NET e C#. Ela projetou APIs e implantou aplicações no Microsoft Azure.

### Azure

> 1) Marina projetou APIs e implantou aplicações no Microsoft Azure, trabalhando com observabilidade e arquitetura de microsserviços [1].
> 2) Ela também trabalhou com arquitetura orientada a eventos para comunicar mudanças entre serviços [5].
>
> Key points:
> * Projetou APIs e implantou aplicações no Microsoft Azure [1].
> * Trabalhou com observabilidade e arquitetura de microsserviços [1].
> * Colaborou com equipes de produto e orientou outras engenheiras [1].
>
> Evidence used:
> * [1] “Na Horizonte Digital, Marina liderou a modernização de serviços .NET e C#. Ela projetou APIs e implantou aplicações no Microsoft Azure. Trabalhou com observabilidade e arquitetura de microsserviços.”

### Paráfrase

> 1) A plataforma de nuvem utilizada para implantar aplicações foi o Microsoft Azure [1].
>
> 2) Key points:
> * Aplicações foram implantadas no Microsoft Azure [1].
>
> 3) Evidence used:
> * [1]

### Redis

> 1) Redis foi utilizado por Marina no desenvolvimento de aplicações de pagamentos para armazenamento em cache [2].
>
> 2) Key points:
> * Redis foi usado para armazenamento em cache em aplicações de pagamentos [2].
>
> 3) Evidence used:
> * [2] Antes de sua experiência na Horizonte Digital, ela desenvolveu aplicações de pagamentos que utilizavam Redis para armazenamento em cache.

### Certificação ausente

> 1) Não é possível determinar em que ano Marina obteve a certificação AWS Solutions Architect com base no contexto fornecido.
> 2) Key points:
> * Não há informação sobre a data da certificação AWS Solutions Architect.
> 3) Evidence used:
> * Context chunks [1], [2], [3], [4], e [5] não mencionam a data da certificação AWS Solutions Architect.

### Kubernetes

> 1) O currículo não afirma que Marina trabalhou profissionalmente com Kubernetes. Ela concluiu um curso introdutório sobre o tema [1].
>
> 2) Key points:
> * Marina concluiu um curso introdutório sobre Kubernetes [1].
> * Não há menção de que ela tenha usado Kubernetes profissionalmente.
>
> 3) Evidence used:
> * [1]

### React Native

> 1) Não é possível determinar se Marina implementou a prova de conceito em React Native com base no contexto fornecido.
> 2) Key points:
> * Uma equipe avaliou React Native em uma prova de conceito de aplicativo móvel, mas a implementação não foi atribuída a Marina [1].
> * Marina é especialista em desenvolver APIs e sistemas distribuídos com .NET e C# [2].
> 3) Evidence used:
> * [1] Uma equipe da Horizonte Digital avaliou React Native em uma prova de conceito de aplicativo móvel. A nota não atribui a implementação a Marina.
> * [2] Marina Duarte é engenheira de software e sua especialidade é desenvolver APIs e sistemas distribuídos com .NET e C#.

## Próximos testes

Ampliar o corpus com trechos de distração e testar k menor que o número de chunks, para medir seleção e ranking. Avaliar separadamente fidelidade de cada afirmação à citação e o idioma dos títulos: em todas as respostas acima, o modelo usou cabeçalhos em inglês apesar das perguntas em português. Comparar mudanças usando o mesmo corpus e versões de modelos; esta linha de base não prova qualidade para a collection real do usuário.
