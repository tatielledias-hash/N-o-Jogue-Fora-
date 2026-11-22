# Registro de Testes de Software

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>, <a href="8-Plano de Testes de Software.md"> Plano de Testes de Software</a>

Para cada caso de teste definido no Plano de Testes de Software, este documento apresenta o registro da execução dos testes realizados pela equipe na aplicação, detalhando o resultado obtido, a evidência capturada, os erros eventualmente identificados e as correções aplicadas.


---


### Registro de Evidências dos Casos de Teste


| **Caso de Teste** | **CT01 – Cadastro de usuário e ganho de fichas iniciais** |
| :--- | :--- |
| **Requisitos Associados** | **RF-001** - O sistema deve permitir que novos usuários realizem o cadastro informando nome, e-mail, senha e endereço (ou CEP/código postal).<br>**RF-003** - O sistema deve conceder automaticamente 10 fichas à conta do usuário imediatamente após a conclusão bem-sucedida do cadastro. |
| **Objetivo do Teste** | Verificar se o usuário consegue se cadastrar preenchendo todos os dados obrigatórios e se o saldo inicial de 10 fichas é creditado corretamente. |
| **Passos** | - Acessar a tela inicial do aplicativo<br>- Clicar em "Cadastrar"<br>- Preencher nome, e-mail, senha e CEP/endereço válido<br>- Clicar no botão "Concluir Cadastro"<br>- Verificar a mensagem "Conta criada com sucesso! Ir para Login".<br> Acessar o perfil e verificar o saldo inicial de fichas. |
| **Critério de Êxito** | - Cadastro realizado com sucesso.<br>- Redirecionamento para a tela principal.<br>- Saldo do usuário exibe exatamente **10 fichas**. |
| **Registro de Evidência** | [Vídeo CT-01](<videos/Video CT-01.mp4>)
| **Erro Identificado** | -Nenhum erro identificado durante a execução do cadastro e a concessão das 10 fichas iniciais. |
| **Correção** | -Nenhuma correção necessária.|


<br>


| **Caso de Teste** | **CT02 – Autenticação e visualização de perfil** |
| :--- | :--- |
| **Requisitos Associados** | **RF-002** - O sistema deve permitir autenticação por login e senha e a visualização do perfil do usuário. |
| **Objetivo do Teste** | Validar se o usuário cadastrado consegue realizar o login e visualizar suas informações pessoais e de saldo no perfil. |
| **Passos** | - Abrir o aplicativo na tela de Login<br>- Digitar o e-mail e a senha cadastrados<br>- Clicar em "Entrar"<br>- Navegar até o Perfil do Usuário |
| **Critério de Êxito** | - Login efetuado com sucesso.<br>- Perfil exibe os dados do usuário e o saldo de fichas atual. |
| **Registro de Evidência** | [Vídeo CT-01](<videos/Video CT-01.mp4>)
| **Erro Identificado** |- Nenhum erro identificado durante a execução do teste. |
| **Correção** |– Nenhuma correção necessária. |


<br>


| **Caso de Teste** | **CT03 – Validação de e-mail/acesso para liberação de fichas** |
| :--- | :--- |
| **Requisitos Associados** | **RF-005** - O sistema deve enviar um e-mail de confirmação ou validar o acesso antes de liberar o uso das fichas iniciais. |
| **Objetivo do Teste** | Garantir que as fichas recebidas no cadastro permaneçam bloqueadas para uso até a validação do acesso/e-mail. |
| **Passos** | - Realizar um novo cadastro de usuário ou acessar uma conta nova<br>- Tentar utilizar as fichas para resgatar um item recém-anunciado sem antes validar o acesso<br>- Acessar a caixa de entrada do e-mail informado e clicar no link de confirmação<br>- Retornar ao aplicativo e tentar realizar o resgate novamente |
| **Critério de Êxito** | - Tentativa de uso das fichas bloqueadas enquanto o e-mail não estiver validado.<br>- Liberação do saldo de fichas imediatamente após a confirmação do e-mail. |
| **Registro de Evidência** | Vídeo CT-03 - A validação de e-mail ainda não foi implementada no aplicativo. Por isso, o usuário consegue fazer o cadastro e acessar o sistema sem precisar confirmar o e-mail. Como essa etapa não existe na versão atual, não foi possível realizar a gravação de um vídeo específico desse teste. A funcionalidade ainda precisa ser desenvolvida para atender ao requisito RF-005. |
| **Erro Identificado** | - A funcionalidade de confirmação de e-mail não está implementada. O usuário consegue acessar o sistema sem validar o endereço de e-mail, e não é apresentado link ou código de confirmação. |
| **Correção** |- 	Pendente - É necessário implementar a funcionalidade de confirmação de e-mail e o bloqueio/liberação das fichas conforme a validação prevista no RF-005. |


<br>


| **Caso de Teste** | **CT04 – Cadastro de doação de item (alimentos/higiene com validade)** |
| :--- | :--- |
| **Requisitos Associados** | **RF-004** - O sistema deve permitir o cadastro de itens para doação, exigindo obrigatoriamente: título, descrição, categoria (alimentos, casa, roupas, pet, higiene), fotos/status e data de validade obrigatória para alimentos/higiene (com sinalização visual automática de urgência para prazos curtos) e estado de conservação para os demais itens. |
| **Objetivo do Teste** | Validar o cadastro de itens das categorias Alimentos ou Higiene, garantindo a obrigatoriedade da data de validade e a sinalização de urgência para prazos curtos. |
| **Passos** | - Estar logado e clicar em "Nova Doação"<br>- Inserir título, descrição, categoria (Alimento ou Higiene) e foto do item<br>- Deixar o campo de data de validade em branco e tentar salvar<br>- Informar uma data de validade próxima (ex: 3 dias) e salvar |
| **Critério de Êxito** | - Bloqueio do cadastro caso a data de validade não seja preenchida.<br>- Item cadastrado com sucesso e exibição automática da sinalização visual de "Urgente" na listagem. |
| **Registro de Evidência** |[Vídeo CT-04](<videos/Vídeo CT-04.mp4>) |
| **Erro Identificado** | O sistema permitiu salvar a doação sem preencher a data de validade, embora esse campo seja obrigatório para alimentos e itens de higiene. Após a publicação, a tela de detalhes exibiu a opção “Solicitar resgate” para a própria pessoa que cadastrou a doação, em vez de apresentar uma opção adequada ao proprietário, como “Editar anúncio” ou “Ver no meu perfil”. Além disso, a tela de detalhes ultrapassou os limites visíveis do celular, e não foi possível retornar à tela anterior pelo aplicativo. Foi necessário fechar e reabrir o aplicativo, o que exigiu a gravação de um segundo vídeo. |
| **Correção** | Não foram implementadas correções até o momento do teste. |


<br>


| **Caso de Teste** | **CT05 – Cadastro de doação de item geral (roupa/casa/pet)** |
| :--- | :--- |
| **Requisitos Associados** | **RF-004** - O sistema deve permitir o cadastro de itens para doação, exigindo obrigatoriamente: título, descrição, categoria (alimentos, casa, roupas, pet, higiene), fotos/status e data de validade obrigatória para alimentos/higiene (com sinalização visual automática de urgência para prazos curtos) e estado de conservação para os demais itens. |
| **Objetivo do Teste** | Validar o cadastro de itens que não exigem validade, garantindo a obrigatoriedade do estado de conservação. |
| **Passos** | - Estar logado e clicar em "Nova Doação"<br>- Inserir título, descrição, categoria (Roupa, Casa ou Pet) e foto do item<br>- Selecionar o estado de conservação e salvar |
| **Critério de Êxito** | - O item é publicado com sucesso no catálogo sem exigir data de validade, contendo o estado de conservação informado. |
| **Registro de Evidência** | [Vídeo CT-05](<videos/Vídeo CT-05.mp4>) |
| **Erro Identificado** | Após a publicação, a tela de detalhes exibiu a opção “Solicitar resgate” para a própria pessoa que cadastrou a doação, em vez de apresentar uma opção adequada ao proprietário, como “Editar anúncio” ou “Ver no meu perfil”. Além disso, a tela de detalhes não se ajustou corretamente à tela do celular, dificultando a navegação e o retorno à tela anterior. |
| **Correção** | Não foram implementadas correções até o momento do teste. |


<br>



| **Caso de Teste** | **CT06 – Listagem de doações e aplicação de filtros** |
| :--- | :--- |
| **Requisitos Associados** | **RF-006** - O sistema deve exibir uma listagem de doações disponíveis e de demandas, permitindo filtros por categoria, localização e status de urgência. |
| **Objetivo do Teste** | Verificar se o catálogo exibe os itens corretamente e se os filtros refinam a busca conforme selecionado. |
| **Passos** | - Acessar a tela do Mural de Doações.<br>- Visualizar os itens disponíveis.<br>- Aplicar os filtros por tipo e categoria.<br>- Verificar os resultados apresentados.<br>- Limpar os filtros e verificar o retorno à listagem. |
| **Critério de Êxito** | - A listagem exibe os itens correspondentes aos filtros aplicados.<br>- Os resultados são atualizados conforme a seleção do usuário.<br>- A listagem original é restaurada após remover os filtros. |
| **Registro de Evidência** | [Vídeo CT-06](<videos/Vídeo CT-06.mp4>) |
| **Erro Identificado** | - Nenhum erro identificado durante a execução dos testes. Os filtros disponíveis na aplicação funcionaram conforme esperado. |
| **Correção** | - N/A. Não foram necessárias correções nas funcionalidades testadas. |




<br>


| **Caso de Teste** | **CT07 – Cálculo e exibição de distância estimada** |
| :--- | :--- |
| **Requisitos Associados** | **RF-010** - O sistema deve calcular e exibir a distância estimada entre o usuário e o endereço ou local definido para retirada da doação. |
| **Objetivo do Teste** | Validar se o sistema calcula e exibe corretamente a distância em quilômetros entre a localização do usuário e o ponto de doação. |
| **Passos** | - Garantir a permissão de localização no dispositivo ou informar o CEP de origem no perfil<br>- Navegar pelo catálogo do Mural de Doações<br>- Abrir os detalhes de um item cadastrado e visualizar distância |
| **Critério de Êxito** | - O card do item e sua tela de detalhes exibem a distância estimada do usuário. |
| **Registro de Evidência** |[ Vídeo CT-07](<videos/Video%20CT07.mp4>). |
| **Erro Identificado** | *(Informar o erro encontrado durante o teste ou indicar "Nenhum erro identificado")* |
| **Correção** | *(Informar a correção implementada na aplicação ou indicar "N/A")* |


<br>


| **Caso de Teste** | **CT08 – Resgate de item recente com gasto de ficha** |
| :--- | :--- |
| **Requisitos Associados** | **RF-007** - O sistema deve permitir que o usuário solicite o resgate de uma doação disponível.<br>**RF-008** - O sistema deve exigir o consumo de uma ficha para solicitar o resgate de uma doação publicada há menos de 48 horas. |
| **Objetivo do Teste** | Garantir o débito de 1 ficha ao resgatar um item cadastrado há menos de 48 horas. |
| **Passos** | - Logar com um usuário que possua saldo positivo de fichas<br>- Acessar um item publicado há menos de 48 horas no Mural de Doações<br>- Clicar em "Solicitar Resgate"<br>- Confirmar o consumo de 1 ficha no Perfil |
| **Critério de Êxito** | - Solicitação de resgate registrada com sucesso.<br>- O saldo do usuário é atualizado, subtraindo exatamente 1 ficha. |
| **Registro de Evidência** |[Vídeo CT-08](<videos/Video%20CT-08.mp4>).|
| **Erro Identificado** | *(Informar o erro encontrado durante o teste ou indicar "Nenhum erro identificado")* |
| **Correção** | *(Informar a correção implementada na aplicação ou indicar "N/A")* |


<br>


| **Caso de Teste** | **CT09 – Resgate de item publicado há mais de 48 horas sem gasto de ficha** |
| :--- | :--- |
| **Requisitos Associados** | **RF-007** - O sistema deve permitir que o usuário solicite o resgate de uma doação disponível.<br>**RF-009** - O sistema deve permitir o resgate de uma doação sem consumo de ficha quando ela estiver publicada há mais de 48 horas sem nenhuma solicitação de resgate. |
| **Objetivo do Teste** | Confirmar a isenção do consumo de ficha para resgates de itens sem solicitações há mais de 48 horas. |
| **Passos** | - Acessar um item publicado há mais de 48 horas no Mural de Doações<br>- Verificar a indicação de resgate grátis (0 fichas)<br>- Clicar em "Solicitar Resgate"<br>- Confirmar a solicitação sem consumo de fichas |
| **Critério de Êxito** | - Solicitação de resgate efetuada com sucesso.<br>- O saldo de fichas do usuário permanece inalterado. |
| **Registro de Evidência** | [Vídeo CT-09](<videos/Video%20CT-09.mp4>).|
| **Erro Identificado** | *(Informar o erro encontrado durante o teste ou indicar "Nenhum erro identificado")* |
| **Correção** | *(Informar a correção implementada na aplicação ou indicar "N/A")* |


<br>



| **Caso de Teste** | **CT10 – Publicação de pedido no Mural de Demandas** |
| :--- | :--- |
| **Requisitos Associados** | **RF-011** - O sistema deve permitir que o usuário publique pedidos de itens no Mural de Demandas, definindo um raio de alcance geográfico configurável para a visibilidade do pedido. |
| **Objetivo do Teste** | Verificar a criação de um pedido no Mural de Demandas com delimitação de raio geográfico. |
| **Passos** | - Estar logado e clicar em "Criar Novo Pedido".<br>- Preencher título da necessidade, descrição e selecionar a categoria.<br>- Configurar o raio de visibilidade.<br>- Clicar em "Publicar Pedido".<br>- Verificar se o pedido aparece no Mural de Demandas. |
| **Critério de Êxito** | - O pedido é salvo e passa a ser exibido no Mural de Demandas para os usuários localizados dentro do raio configurado. |
| **Registro de Evidência** | [Vídeo CT-10](<videos/Vídeo CT-10.mp4>) |
| **Erro Identificado** | - Foi identificada uma inconsistência visual na exibição do raio de alcance. Ao informar "8km", o aplicativo apresentou "8kmkm", duplicando a unidade de medida.<br> |
| **Correção** | - Pendente: ajustar a exibição do raio de alcance para que a unidade "km" apareça apenas uma vez. |



<br>


| **Caso de Teste** | **CT11 – Confirmação de entrega/resgate via QR Code** |
| :--- | :--- |
| **Requisitos Associados** | **RF-014** - O sistema deve disponibilizar uma ferramenta de leitura de QR Code utilizando a câmera do dispositivo, permitindo validar e confirmar o resgate ou a entrega de um item doado. |
| **Objetivo do Teste** | Validar a leitura de QR Code da câmera para concluir a entrega presencial do item. |
| **Passos** | - O recebedor gera/exibe o QR Code na tela do dispositivo<br>- O doador abre a ferramenta de leitor de QR Code no aplicativo<br>- Apontar a câmera do dispositivo para o QR Code para efetuar a leitura |
| **Critério de Êxito** | - A câmera reconhece o QR Code.<br>- O status do resgate/doação muda automaticamente para "Concluído". |
| **Registro de Evidência** | [Vídeo CT-11](<videos/Vídeo CT-11.mp4>) |
| **Erro Identificado** | - O recebedor só consegue visualizar o QR Code no momento do resgate.<br> - O recebedor não recebe nenhuma mensagem de conclusão no momento da leitura, fica na página do QR Code. |
| **Correção** | - Inclusão das solicitações do recebedor em “Minhas Solicitações” e opção para visualizar resgate no histórico.<br> - Redirecionamento do recebedor ao concluir a leitura do QR Code.<br> |


<br>


| **Caso de Teste** | **CT12 – Avaliações e feedback pós-doação** |
| :--- | :--- |
| **Requisitos Associados** | **RF-013** - O sistema deve permitir avaliações e feedbacks entre os usuários após a conclusão de uma doação. |
| **Objetivo do Teste** | Validar a submissão de nota e comentário referente à experiência de doação realizada. |
| **Passos** | - Com a doação no status "Concluído", acessar a tela de "Histórico de Doações"<br>- Clicar em "Avaliar Usuário"<br>- Atribuir nota (1 a 5 estrelas), escrever um comentário de feedback e enviar |
| **Critério de Êxito** | - Avaliação registrada com sucesso e associada ao perfil do usuário avaliado. |
| **Registro de Evidência** | Vídeo CT-12 |
| **Erro Identificado** | *(Informar o erro encontrado durante o teste ou indicar "Nenhum erro identificado")* |
| **Correção** | *(Informar a correção implementada na aplicação ou indicar "N/A")* |


<br>


| **Caso de Teste** | **CT13 – Recompensa de fichas por doação concluída** |
| :--- | :--- |
| **Requisitos Associados** | **RF-015** - O sistema deve adicionar fichas ao saldo do usuário após a confirmação de uma doação concluída, conforme as regras definidas pela plataforma. |
| **Objetivo do Teste** | Garantir o crédito automático de fichas ao doador assim que o resgate for confirmado pela leitura do QR Code. |
| **Passos** | - Concluir a entrega de um item utilizando o QR Code (conforme CT11)<br>- Acessar o perfil da conta do doador<br>- Consultar o extrato de fichas |
| **Critério de Êxito** | - O saldo do doador é incrementado com a quantidade de fichas correspondente após a conclusão da doação. |
| **Registro de Evidência** | [Vídeo CT-13](<videos/Vídeo CT-13.mp4>) |
| **Erro Identificado** | - No CT11 foi identificado que o recebedor teve a ficha debitada antes da conclusão do resgate.<br> - Histórico sem registro das 10 fichas de criação da conta. |
| **Correção** | - Ajustar a lógica do débito de fichas para após a conclusão do resgate.<br> - Incluir histórico das 10 fichas iniciais.<br> - Seria interessante o clique nas fichas do perfil já redirecionar para o histórico |


<br>


| **Caso de Teste** | **CT14 – Histórico de movimentações e transações** |
| :--- | :--- |
| **Requisitos Associados** | **RF-012** - O sistema deve manter um histórico das doações, resgates e movimentações de fichas realizadas pelo usuário. |
| **Objetivo do Teste** | Garantir que todas as fichas e ações operacionais (doações e resgates) estejam visíveis no perfil do usuário. |
| **Passos** | - Navegar até o perfil do usuário<br>- Clicar em "Extrato / Histórico de Atividades"<br>- Verificar as abas de "Doações Feitas", "Resgates Realizados" e "Histórico de Fichas" |
| **Critério de Êxito** | - Exibição em linha do tempo contendo datas, quantidades de fichas debitadas/creditadas e status de cada item transacionado. |
| **Registro de Evidência** | Vídeo CT-14 |
| **Erro Identificado** | *(Informar o erro encontrado durante o teste ou indicar "Nenhum erro identificado")* |
| **Correção** | *(Informar a correção implementada na aplicação ou indicar "N/A")* |


---


## Relatório de testes de software

### Análise dos Resultados e Desempenho

Nesta seção, o grupo apresenta os resultados consolidados da execução dos testes funcionais na aplicação móvel desenvolvida.

- **Pontos Fortes Identificados:**
  - Cadastro de usuários e concessão das 10 fichas iniciais realizados corretamente (CT01).
  - Autenticação e visualização do perfil realizadas sem problemas (CT02).
  - Aplicação dos filtros do catálogo funcionando conforme esperado (CT06).
  - Leitura do QR Code pela câmera do doador e atualização do status da doação para "Concluído" (CT11).

- **Fragilidades e Pontos Fracos:**
  - Ausência da funcionalidade de validação de e-mail durante o cadastro (CT03).
  - Possibilidade de cadastrar alimentos e itens de higiene sem informar a data de validade, além de problemas na exibição das opções ao proprietário e na responsividade da tela de detalhes (CT04).
  - Exibição inadequada da opção "Solicitar resgate" para o próprio usuário que publicou a doação e problemas de responsividade na tela de detalhes (CT05).
  - Inconsistência visual na apresentação do raio de alcance, exibido como "8kmkm" (CT10).
  - Impossibilidade de acessar novamente o QR Code pelo recebedor e ausência de feedback visual adequado após a leitura (CT11).
  - Débito antecipado de fichas e ausência do registro das 10 fichas iniciais no histórico de transações (CT13).

### Principais Falhas Detectadas e Impactos

- **Falha 1:** Ausência da validação de e-mail durante o cadastro (CT03).
  - **Impacto:** Permite o acesso à plataforma sem a confirmação do endereço de e-mail, comprometendo o controle de validação previsto no requisito RF-005.

- **Falha 2:** Possibilidade de cadastrar alimentos e itens de higiene sem data de validade, apresentação inadequada das opções ao proprietário e problemas de responsividade na tela de detalhes (CT04/CT05).
  - **Impacto:** Compromete a aplicação das regras de cadastro, a experiência do usuário e a navegação pelo aplicativo.

- **Falha 3:** Inconsistência na exibição do raio de alcance, apresentado como "8kmkm" (CT10).
  - **Impacto:** Prejudica a apresentação das informações e pode gerar confusão na interpretação da distância configurada.

- **Falha 4:** Impossibilidade de reabrir o QR Code após sair da tela de resgate e ausência de feedback visual ao recebedor após a leitura (CT11).
  - **Impacto:** Pode dificultar a realização da entrega presencial e gerar insegurança pela ausência de confirmação visual.

- **Falha 5:** Débito de ficha antes da conclusão do resgate e ausência do registro das 10 fichas iniciais no histórico de transações (CT11/CT13).
  - **Impacto:** Gera inconsistências no controle das fichas e dificulta o acompanhamento das movimentações realizadas pelo usuário.

### Estratégia de Correção e Evolução para Próximas Iterações

Com base nos problemas identificados durante a bateria de testes, a equipe planeja as seguintes ações de melhoria:

1. **Ajustes no Código e nas Regras de Negócio:**
   - Implementar a validação do endereço de e-mail durante o cadastro, conforme previsto no requisito RF-005.
   - Tornar obrigatória a data de validade para alimentos e itens de higiene.
   - Ajustar a lógica de débito das fichas, garantindo que o desconto ocorra conforme a confirmação do resgate por meio da leitura do QR Code.
   - Registrar as 10 fichas iniciais concedidas no cadastro no histórico de transações.

2. **Aprimoramento da Interface e Usabilidade:**
   - Apresentar opções adequadas ao proprietário da doação, evitando a exibição de "Solicitar resgate" para quem publicou o próprio item.
   - Corrigir a responsividade das telas de detalhes das doações.
   - Corrigir a apresentação do raio de alcance, evitando a duplicação da unidade "km".
   - Disponibilizar as solicitações do recebedor em "Minhas Solicitações", permitindo visualizar novamente o QR Code e consultar o histórico.
   - Implementar feedback visual claro para o recebedor após a leitura do QR Code.
   - Tornar o indicador de fichas no perfil clicável, permitindo acesso direto ao extrato.

3. **Sincronização e Desempenho:**
   - Sincronizar automaticamente o status do resgate entre doador e recebedor, evitando a necessidade de recarregamentos manuais.
