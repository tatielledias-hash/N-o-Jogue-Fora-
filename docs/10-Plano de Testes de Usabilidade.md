# Plano de Testes de Usabilidade

Os testes de usabilidade permitem avaliar a qualidade da interface com o usuário da aplicação interativa.


## Definição dos objetivos


Os objetivos estabelecidos para a avaliação de usabilidade da aplicação são:
- Verificar se os usuários conseguem concluir o fluxo de doação e resgate de itens sem dificuldades.
- Identificar barreiras na navegação do catálogo, aplicação de filtros e localização geográfica.
- Avaliar a eficiência e a clareza no uso do sistema de fichas e na validação via QR Code.
- Testar a acessibilidade e a compreensão dos rótulos por diferentes perfis de usuários.


---


## Seleção dos participantes


Para garantir que os testes reflitam o uso real da plataforma "Não Joga Fora", serão selecionados participantes com diferentes perfis:
- **Quantidade:** 6 participantes voluntários.
- **Diversidade de Perfil:** Pessoas de diferentes faixas etárias, variados níveis de escolaridade e diferentes graus de familiaridade com dispositivos móveis e aplicativos.
- **Privacidade (LGPD):** Nenhum dado sensível ou identificador pessoal direto dos voluntários será exposto nesta documentação.


---


## Definição de cenários de teste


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

