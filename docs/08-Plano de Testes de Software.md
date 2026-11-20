# Plano de Testes de Software

<span style="color:red">Pré-requisitos: <a href="2-Especificação do Projeto.md"> Especificação do Projeto</a></span>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>

Os testes funcionais a serem realizados na aplicação são descritos a seguir.


---


### Casos de Teste - Requisitos Funcionais
<br>


| **Caso de Teste** | **CT01 – Cadastro de usuário e ganho de fichas iniciais** |
| :--- | :--- |
| **Requisitos Associados** | **RF-001** - O sistema deve permitir que novos usuários realizem o cadastro informando nome, e-mail, senha e endereço (ou CEP/código postal).<br>**RF-003** - O sistema deve conceder automaticamente 10 fichas à conta do usuário imediatamente após a conclusão bem-sucedida do cadastro. |
| **Objetivo do Teste** | Verificar se o usuário consegue se cadastrar preenchendo todos os dados obrigatórios e se o saldo inicial de 10 fichas é creditado corretamente. |
| **Passos** | - Acessar a tela inicial do aplicativo<br>- Clicar em "Cadastrar"<br>- Preencher nome, e-mail, senha e CEP/endereço válido<br>- Clicar no botão "Concluir Cadastro"<br>- Acessar o dashboard inicial |
| **Critério de Êxito** | - Cadastro realizado com sucesso.<br>- Redirecionamento para a tela principal.<br>- Saldo do usuário exibe exatamente **10 fichas**. |


<br>


| **Caso de Teste** | **CT02 – Autenticação e visualização de perfil** |
| :--- | :--- |
| **Requisitos Associados** | **RF-002** - O sistema deve permitir autenticação por login e senha e a visualização do perfil do usuário. |
| **Objetivo do Teste** | Validar se o usuário cadastrado consegue realizar o login e visualizar suas informações pessoais e de saldo no perfil. |
| **Passos** | - Abrir o aplicativo na tela de Login<br>- Digitar o e-mail e a senha cadastrados<br>- Clicar em "Entrar"<br>- Navegar até o Perfil do Usuário |
| **Critério de Êxito** | - Login efetuado com sucesso.<br>- Perfil exibe os dados do usuário e o saldo de fichas atual. |


<br>


| **Caso de Teste** | **CT03 – Validação de e-mail/acesso para liberação de fichas** |
| :--- | :--- |
| **Requisitos Associados** | **RF-005** - O sistema deve enviar um e-mail de confirmação ou validar o acesso antes de liberar o uso das fichas iniciais. |
| **Objetivo do Teste** | Garantir que as fichas recebidas no cadastro permaneçam bloqueadas para uso até a validação do acesso/e-mail. |
| **Passos** | - Realizar um novo cadastro de usuário ou acessar uma conta nova<br>- Tentar utilizar as fichas para resgatar um item recém-anunciado sem antes validar o acesso<br>- Acessar a caixa de entrada do e-mail informado e clicar no link de confirmação<br>- Retornar ao aplicativo e tentar realizar o resgate novamente |
| **Critério de Êxito** | - Tentativa de uso das fichas bloqueadas enquanto o e-mail não estiver validado.<br>- Liberação do saldo de fichas imediatamente após a confirmação do e-mail. |


<br>


| **Caso de Teste** | **CT04 – Cadastro de doação de item (alimentos/higiene com validade)** |
| :--- | :--- |
| **Requisitos Associados** | **RF-004** - O sistema deve permitir o cadastro de itens para doação, exigindo obrigatoriamente: título, descrição, categoria (alimentos, casa, roupas, pet, higiene), fotos/status e data de validade obrigatória para alimentos/higiene (com sinalização visual automática de urgência para prazos curtos) e estado de conservação para os demais itens. |
| **Objetivo do Teste** | Validar o cadastro de itens das categorias Alimentos ou Higiene, garantindo a obrigatoriedade da data de validade e a sinalização de urgência para prazos curtos. |
| **Passos** | - Estar logado e clicar em "Nova Doação"<br>- Inserir título, descrição, categoria (Alimento ou Higiene) e foto do item<br>- Deixar o campo de data de validade em branco e tentar salvar<br>- Informar uma data de validade próxima (ex: 3 dias) e salvar |
| **Critério de Êxito** | - Bloqueio do cadastro caso a data de validade não seja preenchida.<br>- Item cadastrado com sucesso e exibição automática da sinalização visual de "Urgente" na listagem. |


<br>


| **Caso de Teste** | **CT05 – Cadastro de doação de item geral (roupa/casa/pet)** |
| :--- | :--- |
| **Requisitos Associados** | **RF-004** - O sistema deve permitir o cadastro de itens para doação, exigindo obrigatoriamente: título, descrição, categoria (alimentos, casa, roupas, pet, higiene), fotos/status e data de validade obrigatória para alimentos/higiene (com sinalização visual automática de urgência para prazos curtos) e estado de conservação para os demais itens. |
| **Objetivo do Teste** | Validar o cadastro de itens que não exigem validade, garantindo a obrigatoriedade do estado de conservação. |
| **Passos** | - Estar logado e clicar em "Nova Doação"<br>- Inserir título, descrição, categoria (Roupa, Casa ou Pet) e foto do item<br>- Selecionar o estado de conservação e salvar |
| **Critério de Êxito** | - O item é publicado com sucesso no catálogo sem exigir data de validade, contendo o estado de conservação informado. |


<br>


| **Caso de Teste** | **CT06 – Listagem de doações e aplicação de filtros** |
| :--- | :--- |
| **Requisitos Associados** | **RF-006** - O sistema deve exibir uma listagem de doações disponíveis e de demandas, permitindo filtros por categoria, localização e status de urgência. |
| **Objetivo do Teste** | Verificar se o catálogo exibe os itens corretamente e se os filtros refinam a busca conforme selecionado. |
| **Passos** | - Acessar a tela de Mural de Doações<br>- Aplicar o filtro por categoria "Casa"<br>-Limpar e aplicar o filtro por status de urgência "Apenas Urgentes"<br>- Limpar filtros e buscar por uma localização/raio específico<br>- Repetir filtragem por categoria no Mural de Demandas |
| **Critério de Êxito** | - A listagem exibe apenas os itens correspondentes às combinações de filtros aplicados. |


<br>


| **Caso de Teste** | **CT07 – Cálculo e exibição de distância estimada** |
| :--- | :--- |
| **Requisitos Associados** | **RF-010** - O sistema deve calcular e exibir a distância estimada entre o usuário e o endereço ou local definido para retirada da doação. |
| **Objetivo do Teste** | Validar se o sistema calcula e exibe corretamente a distância em quilômetros entre a localização do usuário e o ponto de doação. |
| **Passos** | - Garantir a permissão de localização no dispositivo ou informar o CEP de origem no perfil<br>- Navegar pelo catálogo do Mural de Doações<br>- Abrir os detalhes de um item cadastrado e visualizar distância |
| **Critério de Êxito** | - O card do item e sua tela de detalhes exibem a distância estimada do usuário. |


<br>


| **Caso de Teste** | **CT08 – Resgate de item recente com gasto de ficha** |
| :--- | :--- |
| **Requisitos Associados** | **RF-007** - O sistema deve permitir que o usuário solicite o resgate de uma doação disponível.<br>**RF-008** - O sistema deve exigir o consumo de uma ficha para solicitar o resgate de uma doação publicada há menos de 48 horas. |
| **Objetivo do Teste** | Garantir o débito de 1 ficha ao resgatar um item cadastrado há menos de 48 horas. |
| **Passos** | - Logar com um usuário que possua saldo positivo de fichas<br>- Acessar um item publicado há menos de 48 horas no Mural de Doações<br>- Clicar em "Solicitar Resgate"<br>- Confirmar o consumo de 1 ficha no Perfil |
| **Critério de Êxito** | - Solicitação de resgate registrada com sucesso.<br>- O saldo do usuário é atualizado, subtraindo exatamente 1 ficha. |


<br>


| **Caso de Teste** | **CT09 – Resgate de item publicado há mais de 48 horas sem gasto de ficha** |
| :--- | :--- |
| **Requisitos Associados** | **RF-007** - O sistema deve permitir que o usuário solicite o resgate de uma doação disponível.<br>**RF-009** - O sistema deve permitir o resgate de uma doação sem consumo de ficha quando ela estiver publicada há mais de 48 horas sem nenhuma solicitação de resgate. |
| **Objetivo do Teste** | Confirmar a isenção do consumo de ficha para resgates de itens sem solicitações há mais de 48 horas. |
| **Passos** | - Acessar um item publicado há mais de 48 horas no Mural de Doações<br>- Verificar a indicação de resgate grátis (0 fichas)<br>- Clicar em "Solicitar Resgate"<br>- Confirmar a solicitação sem consumo de fichas |
| **Critério de Êxito** | - Solicitação de resgate efetuada com sucesso.<br>- O saldo de fichas do usuário permanece inalterado. |


<br>


| **Caso de Teste** | **CT10 – Publicação de pedido no Mural de Demandas** |
| :--- | :--- |
| **Requisitos Associados** | **RF-011** - O sistema deve permitir que o usuário publique pedidos de itens no Mural de Demandas, definindo um raio de alcance geográfico configurável para a visibilidade do pedido. |
| **Objetivo do Teste** | Verificar a criação de um pedido no mural de demandas com delimitação de raio geográfico. |
| **Passos** | - Estar logado e clicar em "Criar Novo Pedido"<br>- Preencher título da necessidade, descrição e selecionar a categoria<br>- Configurar o raio de visibilidade<br>- Clicar em "Publicar Pedido" |
| **Critério de Êxito** | - O pedido é salvo e passa a ser exibido no Mural de Demandas para os usuários localizados dentro do raio configurado. |


<br>


| **Caso de Teste** | **CT11 – Confirmação de entrega/resgate via QR Code** |
| :--- | :--- |
| **Requisitos Associados** | **RF-014** - O sistema deve disponibilizar uma ferramenta de leitura de QR Code utilizando a câmera do dispositivo, permitindo validar e confirmar o resgate ou a entrega de um item doado. |
| **Objetivo do Teste** | Validar a leitura de QR Code da câmera para concluir a entrega presencial do item. |
| **Passos** | - O recebedor gera/exibe o QR Code na tela do dispositivo<br>- O doador abre a ferramenta de leitor de QR Code no aplicativo<br>- Apontar a câmera do dispositivo para o QR Code para efetuar a leitura |
| **Critério de Êxito** | - A câmera reconhece o QR Code.<br>- O status do resgate/doação muda automaticamente para "Concluído". |


<br>


| **Caso de Teste** | **CT12 – Avaliações e feedback pós-doação** |
| :--- | :--- |
| **Requisitos Associados** | **RF-013** - O sistema deve permitir avaliações e feedbacks entre os usuários após a conclusão de uma doação. |
| **Objetivo do Teste** | Validar a submissão de nota e comentário referente à experiência de doação realizada. |
| **Passos** | - Com a doação no status "Concluído", acessar a tela de "Histórico de Doações"<br>- Clicar em "Avaliar Usuário"<br>- Atribuir nota (1 a 5 estrelas), escrever um comentário de feedback e enviar |
| **Critério de Êxito** | - Avaliação registrada com sucesso e associada ao perfil do usuário avaliado. |


<br>


| **Caso de Teste** | **CT13 – Recompensa de fichas por doação concluída** |
| :--- | :--- |
| **Requisitos Associados** | **RF-015** - O sistema deve adicionar fichas ao saldo do usuário após a confirmação de uma doação concluída, conforme as regras definidas pela plataforma. |
| **Objetivo do Teste** | Garantir o crédito automático de fichas ao doador assim que o resgate for confirmado pela leitura do QR Code. |
| **Passos** | - Concluir a entrega de um item utilizando o QR Code (conforme CT11)<br>- Acessar o perfil da conta do doador<br>- Consultar o extrato de fichas |
| **Critério de Êxito** | - O saldo do doador é incrementado com a quantidade de fichas correspondente após a conclusão da doação. |


<br>


| **Caso de Teste** | **CT14 – Histórico de movimentações e transações** |
| :--- | :--- |
| **Requisitos Associados** | **RF-012** - O sistema deve manter um histórico das doações, resgates e movimentações de fichas realizadas pelo usuário. |
| **Objetivo do Teste** | Garantir que todas as fichas e ações operacionais (doações e resgates) estejam visíveis no perfil do usuário. |
| **Passos** | - Navegar até o perfil do usuário<br>- Clicar em "Extrato / Histórico de Atividades"<br>- Verificar as abas de "Doações Feitas", "Resgates Realizados" e "Histórico de Fichas" |
| **Critério de Êxito** | - Exibição em linha do tempo contendo datas, quantidades de fichas debitadas/creditadas e status de cada item transacionado. |
