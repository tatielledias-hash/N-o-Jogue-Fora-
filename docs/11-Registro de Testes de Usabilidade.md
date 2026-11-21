# Registro de Testes de Usabilidade

O registro de testes de usabilidade é um documento onde são coletadas e organizadas as informações sobre a experiência dos usuários ao interagir com o sistema. Ele inclui dados como tempo de execução de tarefas, taxa de sucesso, dificuldades encontradas, erros cometidos e *feedback* dos usuários. Esse registro permite identificar padrões de uso, obstáculos/dificuldades encontrados na interface e oportunidades de melhoria, fornecendo *insights* quantitativos e qualitativos para otimizar a experiência do usuário. Além disso, serve como base para análises, correções e futuras iterações do sistema, garantindo que ele atenda às necessidades do público-alvo de forma eficiente.


## Perfil dos usuários que participaram do teste


- **Usuário 1:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 2:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 3:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 4:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 5:** 31 anos, superior completo, conhecimento tecnológico avançado
- **Usuário 6:** (idade, escolaridade, conhecimento tecnológico)


---


## Tabela de registro dos testes de usabilidade  


Para registrar os indicadores de cada cenário, é preciso manter a coerência com os critérios quantitativos e qualitativos que foram definidos no plano de testes de usabilidade.


**Cenário 1: Cadastro de usuário e acesso inicial**  
- **Objetivo:** Avaliar a facilidade e a clareza do fluxo de integração (onboarding) e criação de conta.
- **Contexto:** Um novo usuário deseja se cadastrar no aplicativo para começar a doar e resgatar itens em sua comunidade.
- **Tarefa(s):**
  - Acessar a tela de cadastro no aplicativo.
  - Preencher o formulário informando nome, e-mail, senha e CEP/endereço.
  - Finalizar o cadastro e visualizar a tela inicial logado.
- **Critério(s) de Sucesso:**
  - O usuário consegue preencher o formulário sem dúvidas sobre os campos solicitados.
  - A conta é criada com sucesso e o usuário é direcionado para a tela principal contendo o saldo inicial de fichas.
  - O processo é concluído de forma ágil e sem necessidade de auxílio.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 1 | | | | | | |


<br>


**Cenário 2: Cadastro e publicação de doação com validade**  
- **Objetivo:** Avaliar a eficiência e a intuitividade do formulário de doação de alimentos/higiene que exigem data de validade.
- **Contexto:** O usuário possui um pacote de alimento com data de validade próxima que não irá utilizar e deseja disponibilizá-lo para doação na plataforma.
- **Tarefa(s):**
  - Navegar até a opção de publicar nova doação.
  - Preencher os dados obrigatórios: título, descrição, categoria ("Alimentos"), foto e data de validade (até 5 dias).
  - Salvar e confirmar a publicação do item.
- **Critério(s) de Sucesso:**
  - O usuário identifica facilmente o botão para iniciar uma doação.
  - A inclusão da data de validade ocorre sem dificuldades de digitação/seleção.
  - O item é publicado e exibe corretamente o selo de urgência na listagem do catálogo.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 2 | | | | | | |


<br>


**Cenário 3: Busca e filtragem no catálogo de doações**  
- **Objetivo:** Avaliar a facilidade de navegação, busca por palavra-chave e aplicação de filtros na listagem.
- **Contexto:** O usuário deseja encontrar itens de uma categoria específica disponíveis próximos à sua localização atual.
- **Tarefa(s):**
  - Acessar a tela principal de listagem (Mural de Doações).
  - Aplicar o filtro por categoria desejada.
  - Ajustar o filtro de localização/raio geográfico para visualizar itens próximos.
  - Clicar em um dos itens retornados para visualizar os detalhes e a distância estimada.
- **Critério(s) de Sucesso:**
  - Os controles de filtro são identificados visualmente sem ambiguidades.
  - A listagem atualiza corretamente exibindo apenas os itens correspondentes aos filtros aplicados.
  - A distância estimada é exibida de forma clara na tela de detalhes do item.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 3 | | | | | | |


<br>


**Cenário 4: Solicitação de resgate de doação utilizando fichas**  
- **Objetivo:** Validar o entendimento do fluxo de resgate e a clareza sobre o consumo de fichas do saldo do usuário.
- **Contexto:** O usuário navega pelo catálogo, encontra um item recém-publicado do seu interesse e decide solicitar o resgate utilizando suas fichas.
- **Tarefa(s):**
  - Selecionar um item recém-postado no catálogo.
  - Clicar no botão para solicitar resgate.
  - Confirmar a ação na mensagem de aviso de consumo de ficha.
  - Verificar a atualização do status da solicitação.
- **Critério(s) de Sucesso:**
  - O usuário compreende a mensagem informando o débito de 1 ficha antes de confirmar.
  - A solicitação é concluída com sucesso sem erros na interface.
  - O saldo de fichas do usuário é atualizado corretamente no perfil após a confirmação.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 4 |20s | 10|sim | 0|A mensagem avisando sobre o desconto de 1 ficha antes de confirmar ficou bem clara, consegui concluir a solicitação sem dificuldade e conferi no perfil que o saldo foi atualizado corretamente." |[Video Cenario 4](< videos/Video%20CT12%20-%20CT14.mp4>)|


<br>


**Cenário 5: Leitura de QR Code para confirmação de entrega**
- **Objetivo:** Verificar a usabilidade e a acessibilidade do recurso de leitura de QR Code via câmera para validação presencial do resgate.
- **Contexto:** O doador e o recebedor estão reunidos presencialmente para realizar a entrega do item doado e precisam validar a transação no aplicativo.
- **Tarefa(s):**
  - Acessar a funcionalidade de leitor de QR Code no aplicativo.
  - Apontar a câmera do dispositivo para o QR Code gerado pelo outro usuário.
  - Aguardar a leitura e a mensagem de confirmação de conclusão.
- **Critério(s) de Sucesso:**
  - A ferramenta de leitor de QR Code é acessada em até 2 toques na tela.
  - A câmera reconhece o código sem travamentos ou demora excessiva.
  - A tela exibe uma mensagem clara de sucesso informando que a doação foi concluída.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 5 | 16s | 5 | Sim | 0 | Processo fácil, porém o perfil do recebedor não obteve um retorno | [Vídeo Cenário 5](<videos/Vídeo Cenário 5.mp4>) |


<br>


**Cenário 6: Publicação e visualização de pedido no Mural de Demandas**
- **Objetivo:** Avaliar a clareza e a facilidade do fluxo de publicação de necessidades no Mural de Demandas com delimitação de raio geográfico.
- **Contexto:** O usuário precisa de um item específico que não encontrou para doação e decide publicar um pedido de ajuda no Mural de Demandas para os moradores da região.
- **Tarefa(s):**
  - Acessar o Mural de Demandas no aplicativo.
  - Clicar na opção de criar um novo pedido/demanda.
  - Preencher o título, descrição, selecionar a categoria e ajustar o raio de visibilidade em quilômetros.
  - Publicar a solicitação e verificar sua exibição no mural.
- **Critério(s) de Sucesso:**
  - O usuário localiza a opção do Mural de Demandas sem hesitação.
  - O ajuste do raio geográfico de visibilidade é realizado de forma intuitiva.
  - O pedido é publicado com sucesso e fica visível na listagem de solicitações.


| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída?** (Sim/Não) | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 6 | | | | | | |


---


## Relatório dos testes de usabilidade 


O relatório de testes de usabilidade apresenta a análise compilada dos testes realizados, identificação de problemas, propostas de correção e melhorias na interface do sistema.


### Indicadores Consolidados de Usabilidade


A partir do acompanhamento dos 6 cenários de testes individuais realizados, os dados foram consolidados nos seguintes indicadores de desempenho do sistema:


- **Taxa de Conclusão Geral das Tarefas:** [X]% *(Calculado como: Tarefas concluídas com sucesso ÷ 6 cenários testados × 100)*
- **Tempo Médio de Execução por Cenário:** [X] segundos *(Soma do tempo de todos os cenários ÷ 6)*
- **Total de Erros/Impasses Mapeados:** [X] ocorrências *(Soma dos erros registrados ao longo das 6 etapas)*


### Análise Qualitativa e Padrões Identificados
- **Principais Dificuldades Enfrentadas:**
  * Cenário 5: o recebedor não recebeu nenhum retorno visual ou redirecionamento automático na tela após a validação.
- **Tarefas Concluídas sem Problemas vs. Com Falhas:**
  * Cenário 5: a validação pelo lado do doador foi concluída com rapidez e sem erros de operação, mas o fluxo apresentou falha de feedback na interface do recebedor.
- **Sugestões de Melhorias (Interface, Navegação e Acessibilidade):**
  * Cenário 5: implementar mensagem clara de confirmação e redirecionamento automático para o recebedor ao concluir a leitura do QR Code.


### Plano de Ação e Matriz de Prioridade
- **Problemas Críticos (Impedem o uso):**
  * 
- **Problemas Moderados (Dificultam o uso, mas não impedem):**
  * Cenário 5: ausência de retorno visual e redirecionamento automático na tela do recebedor após a leitura do código, gerando dúvida sobre a conclusão da entrega.
- **Problemas Leves (Melhorias estéticas e de fluxo):** 
  * 


### Conclusão e Próximos Passos

O fluxo de validação por QR Code demonstrou ser intuitivo e ágil na operação de leitura pelo doador (16s e zero erros). Para a próxima iteração, a equipe priorizará a sincronização do feedback visual para o recebedor após a confirmação da entrega.
