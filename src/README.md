## Base inicial do projeto

O código está organizado em:

- `mobile`: aplicativo em React Native com Expo e TypeScript.
- `backend`: API em NestJS.
- `bd`: arquivos relacionados ao banco de dados.

No aplicativo, as telas, a navegação e o tema ficam separados em
`mobile/src/screens`, `mobile/src/navigation` e `mobile/src/theme`.

### Pré-requisitos

- Node.js LTS com npm.
- Expo Go no celular para testar o aplicativo.

Execute os comandos abaixo a partir da pasta principal do repositório.

### Executar o aplicativo

```bash
cd src/mobile
npm install
npx expo start
```

Para testar no celular, conecte o computador e o celular à mesma rede Wi-Fi
e abra o QR Code no Expo Go.

### Executar o backend

Em outro terminal:

```bash
cd src/backend
npm install
npm run start:dev
```

A API estará disponível em http://localhost:3000.

### Verificações

Dentro de `src/mobile`:

```bash
npx tsc --noEmit
```

Dentro de `src/backend`:

```bash
npm run build
```

No PowerShell, caso haja bloqueio de execução de scripts, utilize
`npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.

### Estado atual

- Aplicativo testado no iPhone pelo Expo Go.
- Duas telas iniciais com navegação e tema do projeto.
- Verificação de TypeScript e compilação do backend concluídas sem erros.
- CRUDs, autenticação, conexão com MongoDB e integração entre aplicativo
  e API ainda serão implementados.
- Há alertas de dependências pendentes de análise.