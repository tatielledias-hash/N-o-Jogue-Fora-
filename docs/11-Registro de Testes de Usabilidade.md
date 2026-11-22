# Registro de Testes de Usabilidade

O registro de testes de usabilidade é um documento onde são coletadas e organizadas as informações sobre a experiência dos usuários ao interagir com o sistema. Ele inclui dados como tempo de execução de tarefas, taxa de sucesso, dificuldades encontradas, erros cometidos e *feedback* dos usuários. Esse registro permite identificar padrões de uso, obstáculos/dificuldades encontrados na interface e oportunidades de melhoria, fornecendo *insights* quantitativos e qualitativos para otimizar a experiência do usuário. Além disso, serve como base para análises, correções e futuras iterações do sistema, garantindo que ele atenda às necessidades do público-alvo de forma eficiente.


## Perfil dos usuários que participaram do teste


- **Usuário 1:** (idade, escolaridade, conhecimento tecnológico)
- **Usuário 2:** (idade, escolaridade, conhecimento tecnológico)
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
| Usuário 1 | 167 segundos (gravação)|18 |Parcialmente (foi identificada a ausência da funcionalidade de validação de e-mail)|0|  O usuário conseguiu preencher o formulário de cadastro, informando os dados pessoais, e-mail, senha e endereço. O formulário apresenta os campos organizados por informações pessoais e endereço, permitindo o preenchimento dos dados necessários para a criação da conta. Após finalizar o cadastro, foi apresentada a mensagem "Conta criada com sucesso! Ir para Login", indicando que a conta havia sido criada. O usuário precisou acessar a tela de login e informar novamente o e-mail e a senha cadastrados para entrar no aplicativo. Não foi solicitada confirmação do endereço de e-mail por link ou código, permitindo o acesso sem validação. Após a autenticação, conseguiu acessar a tela inicial, localizar o perfil e visualizar as informações da conta. No perfil, foi possível identificar o saldo inicial de 10 fichas disponibilizadas pelo sistema. O fluxo de cadastro e acesso foi concluído com sucesso, porém foi identificada a ausência da funcionalidade de validação de e-mail  |[Vídeo Cenário 1](<videos/Video CT-01.mp4>) |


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
| Usuário 2 | 87s | 17 |Sim | O sistema permite salvar o anúncio sem preencher a data de validade, embora ela seja obrigatória para alimentos e itens de higiene; apresenta o botão “Solicitar resgate” para o próprio usuário que cadastrou o anúncio, em vez de opções adequadas ao proprietário; e apresenta problemas de responsividade na tela de detalhes, dificultando a visualização e a navegação. | O cadastro e a publicação da doação foram realizados sem dificuldades. Foi possível adicionar a foto, preencher a descrição e informar a data de validade. Após a publicação, o anúncio exibiu corretamente o selo de urgência e a data de vencimento. Entretanto, foram identificados três problemas: o sistema permite salvar a doação sem preencher a data de validade, embora esse campo seja obrigatório para alimentos e itens de higiene; apresenta a opção “Solicitar resgate” mesmo para o usuário que cadastrou o anúncio, quando deveria disponibilizar opções como “Editar anúncio” ou “Ver no meu perfil”; e apresenta problemas de responsividade na tela de detalhes, com alguns elementos posicionados fora da área adequada de visualização, dificultando o acesso aos botões e a navegação. No geral, a experiência de cadastro foi satisfatória, mas esses problemas precisam ser corrigidos para garantir o funcionamento adequado e melhorar a usabilidade do aplicativo. |[Vídeo Cenário 2](<videos/Vídeo CT-04.mp4>) |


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
| Usuário 3 | 34s (gravação) | 8 | Parcialmente | 0 nos filtros testados | Os filtros disponíveis foram fáceis de utilizar e atualizaram corretamente a listagem. Quando não havia itens correspondentes, o aplicativo apresentou uma mensagem informativa. Os recursos de localização e distância previstos no plano não foram avaliados na gravação. | [Vídeo Cenário 3](<videos/Vídeo CT-06.mp4>) |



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
| Usuário 4 |20s | 10|sim | 0| "A mensagem avisando sobre o desconto de 1 ficha antes de confirmar ficou bem clara, consegui concluir a solicitação sem dificuldade e conferi no perfil que o saldo foi atualizado corretamente; porém, o layout da tela 'Solicitar resgate' apresenta detalhes fora do padrão visual esperado (como o placeholder '300 x 300' no topo e caixas cinzas em informações de leitura)."|[Video Cenario 4](< videos/Video%20CT12%20-%20CT14.mp4>)|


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



| **Usuário** | **Tempo Total (seg)** | **Quantidade de cliques** | **Tarefa foi concluída? (Sim/Não)** | **Erros Cometidos** | **Feedback do Usuário** | **Vídeo** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Usuário 6 | 53s (gravação) | 11 | Sim | 1 inconsistência visual | O processo de publicação foi simples e intuitivo. Consegui preencher os campos, publicar o pedido e visualizá-lo no Mural de Demandas. O aplicativo apresentou uma mensagem de confirmação. Foi identificada apenas uma inconsistência na exibição do raio de alcance, que apareceu como "8kmkm". | [Vídeo Cenário 6](<videos/Vídeo CT-10.mp4>) |



---



## Relatório dos testes de usabilidade

O relatório de testes de usabilidade apresenta a análise compilada dos testes realizados, a identificação de problemas, as propostas de correção e as melhorias na interface do sistema.

### Indicadores Consolidados de Usabilidade

A partir do acompanhamento dos 6 cenários de testes individuais, os dados serão consolidados nos seguintes indicadores de desempenho do sistema:

  - **Taxa de Conclusão Geral das Tarefas:** [83,33%] *(Tarefas concluídas com sucesso ÷ 6 cenários testados × 100)*
- **Tempo Médio de Execução por Cenário:** [62,83] segundos *(Soma dos tempos de execução dos 6 cenários ÷ 6)*
- **Total de Erros/Impasses Mapeados:** [3] ocorrências *(Soma dos erros registrados ao longo dos 6 cenários)*

*Os indicadores gerais serão preenchidos após a consolidação dos resultados de todos os integrantes da equipe, considerando os tempos efetivos de execução, a conclusão das tarefas e os erros registrados.*

### Análise Qualitativa e Padrões Identificados

- **Principais Dificuldades Enfrentadas:**
  - Cenário 5: o recebedor não recebeu nenhum retorno visual ou redirecionamento automático na tela após a validação do QR Code, dificultando a identificação da conclusão do processo.
  - No Cenário 4, o fluxo funcional de solicitação com débito de 1 ficha e atualização do saldo no perfil ocorreu sem travamentos , mas observou-se desvio de layout na tela "Solicitar resgate" (presença de placeholder 300 x 300 no topo e caixas cinzas em blocos de leitura).   
 
    

- **Tarefas Concluídas sem Problemas vs. Com Falhas:**
  - Cenário 3: a navegação pelo catálogo de doações e a aplicação dos filtros disponíveis ocorreram corretamente. A listagem foi atualizada conforme as opções selecionadas, sem erros identificados durante a execução dessas funcionalidades.
  - Cenário 5: a validação pelo lado do doador foi concluída com rapidez e sem erros de operação, mas o fluxo apresentou falha de feedback na interface do recebedor.
  - Cenário 6: o usuário conseguiu preencher o formulário, publicar a demanda e visualizar o pedido no Mural de Demandas. O aplicativo apresentou uma mensagem de confirmação de sucesso. Apesar da conclusão da tarefa, foi identificada uma inconsistência visual na apresentação do raio de alcance, exibido como "8kmkm".
  - No Cenário 4, a tarefa foi concluída (sim) com 0 erros funcionais na conclusão da solicitação e na atualização do saldo, embora tenha sido registrada uma inconsistência visual/estética na tela "Solicitar resgate"

- **Sugestões de Melhorias (Interface, Navegação e Acessibilidade):**
  - Cenário 5: implementar mensagem clara de confirmação e redirecionamento automático para o recebedor ao concluir a leitura do QR Code.
  - Cenário 6: ajustar a apresentação do raio de alcance para evitar a duplicação da unidade "km", garantindo que a informação seja exibida corretamente ao usuário.
  - **Cenario 4**
   - Interface: Padronização visual na tela "Solicitar resgate": substituir o bloco placeholder 300 x 300 no topo por imagem válida do item (ou tratamento visual adequado quando não houver imagem) e ajustar as caixas cinzas de Descrição e Distância estimada para um formato de leitura coerente com o restante da aplicação, evitando a aparência de campos editáveis.   Destaque visual do débito de ficha e saldo: manter o aviso de desconto de 1 ficha antes da confirmação com destaque visual claro e reforçar a indicação de atualização do saldo após a conclusão da solicitação.
   - Navegação: Feedback claro de retorno após a confirmação: após a confirmação do resgate e atualização do saldo, garantir uma indicação de navegação clara (por exemplo, retorno ou acesso direto ao histórico/perfil) para que o utilizador confirme o estado final sem cliques extras desnecessários (mantendo a fluidez observada nos 10 cliques em 20s).   Consistência entre cabeçalho e ações: manter o comportamento previsível do botão < Voltar em relação ao estado da solicitação em andamento.
   - Acessibilidade:Texto alternativo e contraste: adicionar descrição alternativa (accessibilityLabel) para a imagem/área superior do item (evitando que leitores de tela leiam apenas dimensões como 300 x 300) e verificar o contraste e o tamanho dos textos informativos (como avisos de ficha, distância e avaliação).   Rótulos claros para leitores de tela: garantir que os blocos informativos de leitura não sejam anunciados como campos de entrada editáveis e que o botão Solicitar resgate tenha rótulo claro indicando a ação e o custo da ficha.   

### Plano de Ação e Matriz de Prioridade

- **Problemas Críticos (Impedem o uso):**
  - Nenhum problema crítico foi identificado nos Cenários 3 e 6. Os registros disponíveis não indicam impedimento completo da operação no Cenário 5.
  - Mantém o registo existente do documento de que nenhum problema crítico impediu o uso.

- **Problemas Moderados (Dificultam o uso, mas não impedem):**
  - Cenário 5: ausência de retorno visual e redirecionamento automático na tela do recebedor após a leitura do código, gerando dúvida sobre a conclusão da entrega.

- **Problemas Leves (Melhorias estéticas e de fluxo):**
  - Cenário 6: duplicação da unidade de medida no raio de alcance da demanda ("8kmkm"). A inconsistência compromete a apresentação visual da informação, mas não impediu a publicação e a visualização do pedido.
  - Cenário 4: padronizar o layout da tela "Solicitar resgate", substituindo o placeholder 300 x 300 no topo por imagem válida/tratamento visual adequado e ajustando as caixas cinzas de "Descrição" e "Distância estimada" para apresentação de leitura coerente com o padrão da aplicação.
  - 

### Conclusão e Próximos Passos

Os testes de usabilidade realizados permitiram identificar comportamentos satisfatórios nas funcionalidades avaliadas, além de oportunidades de melhoria na experiência dos usuários.

No **Cenário 3**, a navegação pelo catálogo de doações e a utilização dos filtros disponíveis apresentaram resultados positivos. A aplicação atualizou corretamente a listagem conforme os critérios selecionados, demonstrando funcionamento adequado das opções testadas.

No **Cenário 5**, o fluxo de validação por QR Code demonstrou ser intuitivo e ágil na operação de leitura pelo doador (16 segundos e zero erros). Entretanto, foi identificada a necessidade de melhorar o feedback visual apresentado ao recebedor após a conclusão da entrega.

No **Cenário 6**, o processo de publicação de demandas foi concluído com sucesso. O aplicativo permitiu preencher as informações necessárias, configurar o raio de alcance, publicar a solicitação e visualizar o pedido no Mural de Demandas. Foi identificada uma inconsistência visual na exibição da unidade de medida, sem comprometimento da conclusão do cadastro.

Como próximos passos, recomenda-se priorizar a implementação de uma confirmação visual e o redirecionamento automático para o recebedor após a validação do QR Code, além de corrigir a duplicação da unidade "km" na apresentação do raio de alcance das demandas.

As funcionalidades que apresentaram resultados satisfatórios devem ser mantidas, enquanto os ajustes identificados poderão contribuir para uma experiência mais clara e consistente nas próximas versões do aplicativo.

A consolidação final dos indicadores quantitativos deverá ser realizada após o preenchimento dos resultados dos demais cenários de usabilidade.

No **Cenário 4**, a solicitação com débito de 1 ficha e a atualização do saldo no perfil foram concluídas com sucesso (sim em 20s, com 10 cliques e 0 erros), evidenciando que o fluxo principal funciona conforme esperado, restando apenas ajustes visuais de padronização de layout na tela "Solicitar resgate".

Dica de revisão rápida: na tabela, repare que o texto do link aparece como Video Cenario 4 e o ficheiro enviado na pasta de vídeos chamava-se Video CT12 - CT14.mp4 — confira se o caminho/destino do link está apontando para o ficheiro certo no repositório e se a nomenclatura (Cenário 4 vs. CT12 - CT14) bate com o título do cenário no arquivo.

