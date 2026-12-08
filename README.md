# Sistema de Atendimento Médico

Projeto da disciplina **Criar serviços Web com REST (2026.2)**: sistema web de atendimento médico
com React, Node.js, Express e MySQL, com três perfis de usuário (médico, secretária e paciente).

- **1ª entrega:** backend em Node.js + Express conectado ao MySQL.
- **2ª entrega:** login com bcrypt e JWT, middleware de controle de acesso
  e rotas por perfil; frontend React com login e painéis da secretária, do médico e do paciente.

## Estrutura

```
atendimento-medico/
├── banco/                  # schema.sql e dados.sql (contrato com o projeto de POO)
├── backend/
│   ├── db.js               # pool de conexões mysql2
│   ├── models/Usuario.js   # SQL parametrizado + validação RN01
│   ├── models/Consulta.js  # SQL parametrizado + validação RN02
│   ├── routes/auth.js      # POST /api/auth/login e /api/auth/register
│   ├── routes/consultas.js # POST, GET e PATCH /api/consultas
│   ├── routes/usuarios.js  # GET /api/usuarios (lista para o agendamento)
│   ├── middleware/auth.js  # auth (token JWT) e permitir(...perfis)
│   ├── utils/ErroApi.js    # erro com status HTTP e mensagem em português
│   ├── postman/            # coleção de testes para importar no Postman
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/               # React + Vite
    ├── src/services/api.js # axios com VITE_API_URL e token em toda requisição
    ├── src/pages/          # Login e os painéis de cada perfil
    ├── src/components/     # cabeçalho com o botão Sair e etiqueta de status
    ├── src/RotaProtegida.jsx
    └── .env.example
```

## Como executar

Pré-requisitos: **Node.js LTS** (`node -v`, `npm -v`) e **MySQL 8** rodando.

1. Crie o banco executando `banco/schema.sql` no MySQL Workbench (ou DBeaver).
   Em seguida, execute `banco/dados.sql` (use o arquivo do projeto de POO).
2. Configure o backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env     # no Windows: copy .env.example .env
   ```
   Edite o `.env` com a senha do seu MySQL (`DB_PASSWORD`) e troque o `JWT_SECRET` por um texto
   longo e aleatório. Sem `JWT_SECRET` a API não inicia.
3. Inicie a API:
   ```bash
   npm run dev
   ```
   Saída esperada:
   ```
   MySQL conectado
   API na porta 5000
   ```
4. Em outro terminal, inicie o frontend:
   ```bash
   cd frontend
   npm install
   cp .env.example .env     # no Windows: copy .env.example .env
   npm run dev
   ```
   Abra `http://localhost:5173`. O `.env` do frontend só tem `VITE_API_URL`
   (padrão `http://localhost:5000/api`).

## Frontend

- **Login:** e-mail e senha, com "Lembrar de mim" e "Esqueci minha senha". Depois do login cada
  perfil vai para a sua tela: `/secretaria`, `/medico` ou `/paciente`.
- **Lembrar de mim (RN10):** marcado, o token fica no `localStorage` (sobrevive ao fechar o navegador);
  desmarcado, fica no `sessionStorage` e some ao fechar a aba. O token vale 1 dia nos dois casos.
- **Rotas protegidas:** sem login volta para `/login`; perfil errado vai para o próprio painel.
  Isso é só navegação, quem bloqueia de fato é o backend (401/403).
- **Sair (RF11):** apaga o token e volta para o login. Token vencido também volta para o login.
- **Secretária:** lista todas as consultas com filtro por status, edita (status, observações,
  remarcar), cancela, agenda consultas escolhendo paciente e médico da lista e cadastra usuários.
- **Médico (RF09):** vê a própria agenda, separada em próximos atendimentos e histórico, e
  registra o atendimento com as observações.
- **Paciente (RF10):** vê só as próprias consultas, com médico, status e observações.

## Rotas

Base: `http://localhost:5000/api`

| Método | Rota | Quem pode | Descrição | Respostas |
|---|---|---|---|---|
| POST | `/auth/login` | Qualquer pessoa | Login; devolve o token JWT | 200, 400, 401 |
| POST | `/auth/register` | Secretária | Cadastra usuário (RF01) | 201, 400, 401, 403 |
| GET | `/usuarios?perfil=medico` | Secretária | Lista usuários, com filtro opcional por perfil (usado no agendamento) | 200, 400, 401, 403 |
| POST | `/consultas` | Secretária | Agenda consulta (RF02) | 201, 400, 401, 403 |
| GET | `/consultas` | Secretária | Lista todas as consultas com nomes de paciente e médico (RF03) | 200, 401, 403 |
| GET | `/consultas/medico` | Médico | Agenda do médico logado (RF09) | 200, 401, 403 |
| GET | `/consultas/minhas` | Paciente | Consultas do paciente logado (RF10, RN09) | 200, 401, 403 |
| PATCH | `/consultas/:id` | Secretária | Altera status, observações e/ou data_hora (RF04) | 200, 400, 401, 403, 404 |
| PATCH | `/consultas/:id/atendimento` | Médico da consulta | Registra o atendimento e marca como realizada (RF09, RN09) | 200, 400, 401, 403, 404 |

### Autenticação

Faça login e envie o token nas rotas protegidas, no cabeçalho `Authorization: Bearer <token>`.

```json
POST /api/auth/login
{ "email": "ana@clinica.com", "senha": "123456" }

Resposta 200:
{ "mensagem": "Login realizado com sucesso.", "token": "eyJ...",
  "usuario": { "id": 1, "nome": "Ana Secretária", "email": "ana@clinica.com", "perfil": "secretaria" } }
```

- O token carrega `id` e `perfil` e vale 1 dia (`expiresIn: "1d"`).
- E-mail inexistente e senha errada dão a mesma resposta: 401 `E-mail ou senha inválidos.`
- Sem token, token inválido ou expirado: 401. Perfil sem permissão: 403.
- Usuários do `banco/dados.sql` (todos com senha `123456`): `ana@clinica.com` (secretária),
  `carlos@clinica.com` e `marta@clinica.com` (médicos), `joao@email.com`, `maria@email.com` e
  `pedro@email.com` (pacientes).

### Exemplos

Cadastro de usuário:

```json
POST /api/auth/register
{
  "nome": "João Pereira",
  "email": "joao.pereira@email.com",
  "senha": "123456",
  "perfil": "paciente",
  "cpf": "123.456.789-09",
  "telefone": "(83) 99999-0000"
}
```

Campos opcionais por perfil: `crm` e `especialidade` (médico); `cpf` e `telefone` (paciente).

Agendamento:

```json
POST /api/consultas
{ "paciente_id": 3, "medico_id": 1, "data_hora": "2026-11-20 14:30" }
```

Alteração (qualquer combinação dos campos):

```json
PATCH /api/consultas/1
{ "status": "realizada", "observacoes": "Retorno em 30 dias." }
```

Registro de atendimento (token do médico da consulta):

```json
PATCH /api/consultas/1/atendimento
{ "observacoes": "Pressão 12/8. Manter medicação e retornar em 60 dias." }
```

Observações são obrigatórias. Consulta de outro médico dá 403 e consulta cancelada dá 400.

Todas as respostas são JSON. Erros vêm no formato `{ "erro": "mensagem em português" }`.

### Testes

Importe `backend/postman/atendimento-medico.postman_collection.json` no Postman (ou Insomnia)
e execute as requisições **na ordem**. A primeira faz login com a secretária do `dados.sql` e guarda
o token, que a coleção envia em todas as requisições. Os IDs criados ficam nas variáveis da coleção.
Antes de repetir os testes, apague os registros ou troque os e-mails, porque o e-mail é único.

## Regras implementadas

- **RN01:** nome obrigatório; e-mail obrigatório, válido, único e gravado em minúsculas; senha com
  no mínimo 6 caracteres; perfil `medico`, `secretaria` ou `paciente`. E-mail ou CPF repetido
  (`ER_DUP_ENTRY`) gera 400.
- **RN02:** `paciente_id` precisa ter perfil paciente e `medico_id` perfil médico; `data_hora`
  obrigatória e válida; status `agendada`, `realizada` ou `cancelada`; o mesmo médico não pode ter
  duas consultas no mesmo horário (400, inclusive ao remarcar).
- **RN03:** a API executa `SELECT 1` e só chama `app.listen` depois que o MySQL responde.
- **Login e acesso:** senha conferida com `bcrypt.compare`; token JWT assinado com `JWT_SECRET`;
  middleware `auth` (token obrigatório, 401) e `permitir(...perfis)` (perfil, 403). O cadastro de
  usuários é exclusivo da secretária.
- **RNF01:** 201 para criação; 200 para consulta e alteração; 400 para dados inválidos; 404 para
  recurso inexistente.
- **RNF02:** todo SQL usa `pool.execute` com parâmetros `?`. Erros inesperados devolvem uma
  mensagem genérica, sem stack trace nem SQL.
- **RNF03:** CORS liberado apenas para `http://localhost:5173`.

## Interpretações adotadas

1. **Senha já com hash bcrypt (custo 10):** a coluna `senha` do schema guarda hash BCrypt e o
   `dados.sql` do projeto de POO usa jBCrypt. O hash na 1ª entrega mantém o banco coerente
   entre os dois projetos. A senha e o hash nunca são devolvidos pela API.
2. **Remarcação pelo PATCH `/consultas/:id`:** além de `status` e `observacoes` (RF04), a rota
   aceita `data_hora`, já que a seção 3.4 indica "remarcar, cancelar" para ela.
3. **ID de paciente ou médico inexistente ao agendar:** retorna **400** (dado enviado inválido).
   O 404 fica para a consulta inexistente em `/consultas/:id`.
4. **Formato de data/hora:** aceita `AAAA-MM-DD HH:MM`, com ou sem segundos, separado por espaço
   ou `T`. A API devolve no formato `AAAA-MM-DD HH:MM:SS`, sem conversão de fuso (`dateStrings`).
5. **CPF:** aceita com ou sem máscara e é gravado com 11 dígitos.
6. **Validade do token:** 1 dia (RN06). O "Lembrar de mim" só muda onde o token é guardado no navegador.
7. **Login sem e-mail ou senha:** retorna **400** (dado faltando). Credenciais erradas retornam **401**.
8. **Registro de atendimento:** grava as observações e muda o status para `realizada`.
   Não é permitido em consulta cancelada (400).
9. **Primeira secretária:** como o cadastro exige uma secretária logada, a primeira vem do
   `banco/dados.sql`, com a senha já em hash BCrypt.
10. **Esqueci minha senha:** a API não tem rota de recuperação de senha, então o link orienta
   o usuário a procurar a secretária, que cadastra uma nova senha.
11. **Listagem de usuários:** a rota `GET /api/usuarios` foi criada para o formulário de
   agendamento mostrar os nomes em vez de pedir o ID. É exclusiva da secretária e não
   devolve a senha.

> Use apenas dados fictícios.
