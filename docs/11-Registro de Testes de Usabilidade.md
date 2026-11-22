# Registro de Testes de Usabilidade

O registro de testes de usabilidade é um documento onde são coletadas e organizadas as informações sobre a experiência dos usuários ao interagir com o sistema. Ele inclui dados como tempo de execução de tarefas, taxa de sucesso, dificuldades encontradas, erros cometidos e *feedback* dos usuários. Esse registro permite identificar padrões de uso, obstáculos/dificuldades encontrados na interface e oportunidades de melhoria, fornecendo *insights* quantitativos e qualitativos para otimizar a experiência do usuário. Além disso, serve como base para análises, correções e futuras iterações do sistema, garantindo que ele atenda às necessidades do público-alvo de forma eficiente.


## Perfil dos usuários que participaram do teste


- **Usuário 1:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 2:** (30, superior completo, conhecimento tecnológico intermediario)
- **Usuário 3:** (22 anos, superior completo, conhecimento tecnológico avançado)
- **Usuário 4:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 5:** 31 anos, superior completo, conhecimento tecnológico avançado)
- **Usuário 6:** (22 anos, superior completo, conhecimento tecnológico avançado)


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
| Usuário 1 | 167 segundos (gravação)|18 |Parcialmente (foi identificada a ausência da funcionalidade de validação de e-mail)| 1 |  O usuário conseguiu preencher o formulário de cadastro, informando os dados pessoais, e-mail, senha e endereço. O formulário apresenta os campos organizados por informações pessoais e endereço, permitindo o preenchimento dos dados necessários para a criação da conta. Após finalizar o cadastro, foi apresentada a mensagem "Conta criada com sucesso! Ir para Login", indicando que a conta havia sido criada. O usuário precisou acessar a tela de login e informar novamente o e-mail e a senha cadastrados para entrar no aplicativo. Não foi solicitada confirmação do endereço de e-mail por link ou código, permitindo o acesso sem validação. Após a autenticação, conseguiu acessar a tela inicial, localizar o perfil e visualizar as informações da conta. No perfil, foi possível identificar o saldo inicial de 10 fichas disponibilizadas pelo sistema. O fluxo de cadastro e acesso foi concluído com sucesso, porém foi identificada a ausência da funcionalidade de validação de e-mail  |[Vídeo Cenário 1](<videos/Video CT-01.mp4>) |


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
| Usuário 2 | 80s | 19 |Sim | 3 | O cadastro e a publicação da doação foram realizados sem dificuldades. Foi possível adicionar a foto, preencher a descrição e informar a data de validade. Após a publicação, o anúncio exibiu corretamente o selo de urgência e a data de vencimento. Entretanto, foram identificados três problemas: o sistema permite salvar a doação sem preencher a data de validade, embora esse campo seja obrigatório para alimentos e itens de higiene; apresenta a opção “Solicitar resgate” mesmo para o usuário que cadastrou o anúncio, quando deveria disponibilizar opções como “Editar anúncio” ou “Ver no meu perfil”; e apresenta problemas de responsividade na tela de detalhes, com alguns elementos posicionados fora da área adequada de visualização, dificultando o acesso aos botões e a navegação. No geral, a experiência de cadastro foi satisfatória, mas esses problemas precisam ser corrigidos para garantir o funcionamento adequado e melhorar a usabilidade do aplicativo. |[Vídeo Cenário 2](<videos/Vídeo CT-04.mp4>) |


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
  - A listagem atualiza corretamente, exibindo apenas os itens correspondentes aos filtros aplicados.
  - A distância estimada é exibida claramente na tela de detalhes do item.



| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída? (Sim/Não)** | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 3 | 34s (gravação) | 8 | Parcialmente | 0 | Os filtros disponíveis foram fáceis de utilizar e atualizaram corretamente a listagem. Quando não havia itens correspondentes, o aplicativo apresentou uma mensagem informativa. Os recursos de localização e distância previstos no plano não foram avaliados na gravação. | [Vídeo Cenário 3](<videos/Vídeo CT-06.mp4>) |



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
| Usuário 4 |20s | 10|sim | 1 | "A mensagem avisando sobre o desconto de 1 ficha antes de confirmar ficou bem clara, consegui concluir a solicitação sem dificuldade e conferi no perfil que o saldo foi atualizado corretamente; porém, o layout da tela 'Solicitar resgate' apresenta detalhes fora do padrão visual esperado (como o placeholder '300 x 300' no topo e caixas cinzas em informações de leitura)."|[Video Cenario 4](< videos/Video%20CT12%20-%20CT14.mp4>)|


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
| Usuário 5 | 16s | 5 | Sim | 1 | Processo fácil, porém o perfil do recebedor não obteve um retorno | [Vídeo Cenário 5](<videos/Vídeo Cenário 5.mp4>) |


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



| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída? (Sim/Não)** | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 6 | 53s (gravação) | 11 | Sim | 1 | O processo de publicação foi simples e intuitivo. Consegui preencher os campos, publicar o pedido e visualizá-lo no Mural de Demandas. O aplicativo apresentou uma mensagem de confirmação. Foi identificada apenas uma inconsistência na exibição do raio de alcance, que apareceu como "8kmkm". | [Vídeo Cenário 6](<videos/Vídeo CT-10.mp4>) |



---



## Relatório dos testes de usabilidade

O relatório de testes de usabilidade apresenta a análise compilada dos testes realizados, a identificação de problemas, as propostas de correção e as melhorias na interface do sistema.

### Indicadores Consolidados de Usabilidade

A partir do acompanhamento dos 6 cenários de testes individuais, os dados serão consolidados nos seguintes indicadores de desempenho do sistema:

  - **Taxa de Conclusão Geral das Tarefas:** [66,67%] *(4 tarefas concluídas integralmente ÷ 6 cenários testados × 100)*
- **Tempo Médio de Execução por Cenário:** [61,67] segundos *(soma dos tempos de execução dos seis cenários, totalizando 370 segundos, dividida por 6)*
- **Total de Erros/Impasses Mapeados:** [7] ocorrências *(considerando individualmente os problemas funcionais e visuais registrados nos cenários avaliados)*

*A taxa de conclusão considera apenas as tarefas finalizadas integralmente. Os cenários concluídos parcialmente foram contabilizados separadamente, pois apresentaram funcionalidades que não puderam ser totalmente avaliadas.*

### Análise Qualitativa e Padrões Identificados

- **Principais Dificuldades Enfrentadas:**

 - Cenário 1: ausência de validação do endereço de e-mail durante o cadastro, permitindo o acesso à plataforma sem confirmação do e-mail informado.

 - Cenário 2: possibilidade de cadastrar alimentos sem informar a data de validade, exibição da opção “Solicitar resgate” para o próprio usuário que publicou a doação e problemas de responsividade na tela de detalhes.

 - Cenário 4: inconsistências visuais na tela de solicitação de resgate, incluindo a presença de um placeholder com as dimensões “300 x 300” e caixas cinzas em informações de leitura.

 - Cenário 5: ausência de retorno visual adequado ao recebedor após a validação do QR Code.

 - Cenário 6: inconsistência na apresentação do raio de alcance, exibido como “8kmkm”.


- **Tarefas Concluídas sem Problemas vs. Com Falhas:**
  
 - Cenário 2: o cadastro foi realizado com sucesso e o selo de urgência foi exibido corretamente quando a data de validade foi preenchida. Entretanto, foram identificadas falhas na obrigatoriedade da validade, nas opções apresentadas ao proprietário e na responsividade da tela.

 - Cenário 3: a navegação pelo catálogo e a aplicação dos filtros disponíveis ocorreram corretamente. Entretanto, os recursos de localização e distância não foram avaliados.

 - Cenário 4: a solicitação de resgate foi concluída e o saldo de fichas foi atualizado corretamente, apesar das inconsistências visuais.

 - Cenário 5: a leitura do QR Code foi realizada, mas houve falha no retorno visual apresentado ao recebedor.

 - Cenário 6: a publicação da demanda foi concluída com sucesso, apesar da inconsistência na exibição do raio de alcance.

- **Sugestões de Melhorias (Interface, Navegação e Acessibilidade):**

  - Cenário 1: implementar a validação do endereço de e-mail durante o cadastro, por meio de link ou código de confirmação.
  - Cenário 2: tornar obrigatória a data de validade para alimentos e itens de higiene, apresentar opções adequadas ao proprietário da doação e corrigir a responsividade da tela de detalhes.
  - Cenário 5: implementar mensagem clara de confirmação e redirecionamento automático para o recebedor ao concluir a leitura do QR Code.
  - Cenário 6: ajustar a apresentação do raio de alcance para evitar a duplicação da unidade "km", garantindo que a informação seja exibida corretamente ao usuário.
  - Cenario 4
   - Interface: Padronização visual na tela "Solicitar resgate": substituir o bloco placeholder 300 x 300 no topo por imagem válida do item (ou tratamento visual adequado quando não houver imagem) e ajustar as caixas cinzas de Descrição e Distância estimada para um formato de leitura coerente com o restante da aplicação, evitando a aparência de campos editáveis.   Destaque visual do débito de ficha e saldo: manter o aviso de desconto de 1 ficha antes da confirmação com destaque visual claro e reforçar a indicação de atualização do saldo após a conclusão da solicitação.
   - Navegação: Feedback claro de retorno após a confirmação: após a confirmação do resgate e atualização do saldo, garantir uma indicação de navegação clara (por exemplo, retorno ou acesso direto ao histórico/perfil) para que o utilizador confirme o estado final sem cliques extras desnecessários (mantendo a fluidez observada nos 10 cliques em 20s).   Consistência entre cabeçalho e ações: manter o comportamento previsível do botão < Voltar em relação ao estado da solicitação em andamento.
   - Acessibilidade:Texto alternativo e contraste: adicionar descrição alternativa (accessibilityLabel) para a imagem/área superior do item (evitando que leitores de tela leiam apenas dimensões como 300 x 300) e verificar o contraste e o tamanho dos textos informativos (como avisos de ficha, distância e avaliação).   Rótulos claros para leitores de tela: garantir que os blocos informativos de leitura não sejam anunciados como campos de entrada editáveis e que o botão Solicitar resgate tenha rótulo claro indicando a ação e o custo da ficha.   

### Plano de Ação e Matriz de Prioridade

- **Problemas Críticos (Impedem o uso):**
  - Nenhum problema crítico foi identificado nos Cenários 3 e 6. Os registros disponíveis não indicam impedimento completo da operação no Cenário 5.
  - Mantém o registo existente do documento de que nenhum problema crítico impediu o uso.
  - Corrigir a obrigatoriedade da data de validade do Cenário 2, as opções exibidas ao proprietário e a responsividade da tela de detalhes.

- **Problemas Moderados (Dificultam o uso, mas não impedem):**
  - Cenário 5: implementar uma mensagem clara de confirmação e um retorno visual adequado ao recebedor após a validação do QR Code.

- **Problemas Leves (Melhorias estéticas e de fluxo):**
  - Cenário 6: duplicação da unidade de medida no raio de alcance da demanda ("8kmkm"). A inconsistência compromete a apresentação visual da informação, mas não impediu a publicação e a visualização do pedido.
  - Cenário 4: padronizar o layout da tela "Solicitar resgate", substituindo o placeholder 300 x 300 no topo por imagem válida/tratamento visual adequado e ajustando as caixas cinzas de "Descrição" e "Distância estimada" para apresentação de leitura coerente com o padrão da aplicação.
  - 

### Conclusão e Próximos Passos

Os testes de usabilidade realizados permitiram avaliar diferentes funcionalidades do aplicativo, identificando pontos positivos na experiência de utilização e problemas que precisam ser corrigidos para melhorar a qualidade da aplicação.

No **Cenário 1**, o processo de cadastro foi realizado, porém foi identificada a ausência de validação do endereço de e-mail, permitindo o acesso sem confirmação do e-mail informado.

No **Cenário 2**, o cadastro e a publicação da doação foram realizados com sucesso, incluindo a exibição do selo de urgência quando a validade foi preenchida. Entretanto, foram identificadas falhas na obrigatoriedade da data de validade, nas opções apresentadas ao proprietário do anúncio e na responsividade da tela de detalhes.

No **Cenário 3**, a navegação pelo catálogo e a utilização dos filtros disponíveis apresentaram resultados positivos. Entretanto, os recursos de localização e distância estimada não foram avaliados, sendo necessária uma validação complementar.

No **Cenário 4**, a solicitação de resgate foi concluída com sucesso, incluindo o desconto de uma ficha e a atualização do saldo no perfil. Foram observadas apenas inconsistências visuais na tela de solicitação.

No **Cenário 5**, a leitura do QR Code foi realizada de forma rápida, mas foi identificada a necessidade de melhorar o retorno visual apresentado ao recebedor após a validação.

No **Cenário 6**, a publicação de demandas foi concluída com sucesso, embora tenha sido identificada uma inconsistência visual na apresentação do raio de alcance.

Como próximos passos, recomenda-se priorizar a correção das falhas funcionais e de navegação identificadas, especialmente a obrigatoriedade da data de validade, a adequação das opções disponíveis ao proprietário da doação e os problemas de responsividade. Também devem ser implementadas melhorias no feedback visual do processo de validação por QR Code e corrigidas as inconsistências de apresentação identificadas.

Por fim, recomenda-se realizar novos testes após a implementação das correções, incluindo a avaliação dos recursos de localização e distância estimada, que não foram contemplados integralmente durante os testes realizados.

- 
Dica de revisão rápida: na tabela, repare que o texto do link aparece como Video Cenario 4 e o ficheiro enviado na pasta de vídeos chamava-se Video CT12 - CT14.mp4 — confira se o caminho/destino do link está apontando para o ficheiro certo no repositório e se a nomenclatura (Cenário 4 vs. CT12 - CT14) bate com o título do cenário no arquivo.

