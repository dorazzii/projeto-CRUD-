# API de Controle Financeiro Pessoal

Trabalho de Programação e Técnicas para Aplicações Servidor 3.

**Equipe:** Rafael de Almeida Souza Rodrigues e Henrique Dorazzi dos Reis

**Tema:** Controle financeiro pessoal

## Problema

Saber para onde o dinheiro está indo. Muita gente se surpreende ao somar, no fim do mês, quanto gasta em delivery ou assinaturas. Sem registro, o dinheiro simplesmente "some".

## Como rodar

Requisitos: Node.js 18 ou superior e Docker.

Entre na pasta `PTAS` e crie um arquivo `.env` (ele não vai para o repositório). Há um modelo em `.env.example`:

    MONGO_USER=admin
    MONGO_PASSWORD=senha_dev_123
    MONGO_DB=controle_financeiro
    MONGODB_URI=mongodb://admin:senha_dev_123@localhost:27017/controle_financeiro?authSource=admin

Depois:

    cd PTAS
    npm install
    npm run dev

O `npm run dev` inicia sozinho o container do MongoDB (`db:start`) e depois o servidor em http://localhost:3000, reiniciando a cada alteração. Ao subir, o terminal mostra `MongoDB conectado ao banco controle_financeiro` e `Servidor rodando em http://localhost:3000`.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | sobe o MongoDB e o servidor com reinício automático |
| `npm start` | sobe só o servidor (use com um MongoDB já rodando, como o Atlas) |
| `npm run db:start` | cria ou inicia o container do MongoDB |
| `npm run db:stop` | para o container do MongoDB |
| `npm run db:reset` | apaga o container e o volume (apaga todos os dados e a senha do banco) |

### Problemas comuns

- **`Authentication failed`:** sobrou um container antigo do MongoDB, criado sem senha, ocupando a porta 27017. Rode `docker rm -f $(docker ps -aq)` e `npm run db:reset`, depois `npm run dev`. A senha do `.env` só vale na primeira criação do volume.
- **`port is already allocated`:** outro container está usando a porta 27017. Veja com `docker ps -a` e remova o antigo.
- **Erro 401 no GitHub Codespaces:** a porta 3000 está privada. Na aba **Ports**, clique com o botão direito na porta 3000, escolha *Port Visibility* e depois **Public**. Em ferramentas externas (Postman), use o endereço da coluna *Forwarded Address* no lugar de `localhost:3000`.
- **Sem Docker:** use o MongoDB Atlas, coloque a connection string em `MONGODB_URI` no `.env`, e rode com `npm start`.

## Estrutura

    PTAS/
      src/
        server.js        carrega o .env, conecta ao MongoDB e sobe o servidor (listen)
        app.js           configura o Express, chama as rotas e exporta o app
        config/          conexão com o MongoDB
        routes/          qual URL chama qual controller
        controllers/     lê a requisição, chama o service e monta a resposta
        services/        regras de negócio e validações
        models/          acesso ao banco: inserir, buscarTodas, buscarPorId, atualizar, remover
        middlewares/     logger, identificação do usuário e validações de lançamento
        utils/           erros de negócio
      scripts/
        iniciar-mongo.sh inicia o container do MongoDB

O fluxo de uma requisição é routes, controllers, services e models.

## Banco de dados

Os dados ficam no MongoDB, em um container Docker com volume, então continuam existindo quando o servidor reinicia. As coleções são `usuarios`, `contas`, `categorias` e `lancamentos`.

## Identificação do usuário

Não há login. As rotas de contas, categorias, lançamentos e resumo exigem o header `x-user-id` com o id de um usuário criado em `POST /usuarios`. Cada usuário só enxerga os próprios dados.

No Postman, o header vai na aba **Headers**: Key `x-user-id`, Value `1` (o id do usuário), com a caixa marcada.

Respostas de erro (400):

    { "erro": "O header x-user-id não chegou na API" }
    { "erro": "x-user-id inválido: \"abc\". Envie só o número" }
    { "erro": "Não existe usuário com id 5. Crie um em POST /usuarios" }

## Regras de negócio

1. **Limite de gastos por categoria:** cada categoria de despesa pode ter um limite, em percentual da receita do mês (por exemplo, lazer no máximo 10%). Uma despesa que faria a categoria passar desse limite é recusada.
2. **Reserva mínima:** as despesas do mês não podem passar de 80% da receita, garantindo no mínimo 20% de reserva.
3. **Exclusão protegida:** conta e categoria com lançamentos, e usuário com contas, categorias ou lançamentos, não podem ser removidos.
4. **Despesa exige receita:** não é possível lançar despesa em um mês sem receita registrada.

## Endpoints

### Usuários

Estas rotas **não** exigem o header `x-user-id`.

**POST /usuarios** cria um usuário.

    Corpo: { "nome": "Henrique", "email": "h@email.com" }
    Resposta 201: { "id": 1, "nome": "Henrique", "email": "h@email.com" }
    Erro 400: { "erro": "nome e email são obrigatórios" }

**GET /usuarios** lista os usuários.

    Resposta 200: [ { "id": 1, "nome": "Henrique", "email": "h@email.com" } ]

**GET /usuarios/:id** busca um usuário.

    Resposta 200: { "id": 1, "nome": "Henrique", "email": "h@email.com" }
    Erro 404: { "erro": "Usuário não encontrado" }

**PUT /usuarios/:id** atualiza nome e/ou email. Pode enviar só um dos campos.

    Corpo: { "nome": "Henrique Dorazzi", "email": "novo@email.com" }
    Resposta 200: { "id": 1, "nome": "Henrique Dorazzi", "email": "novo@email.com" }
    Erro 400: { "erro": "Informe nome ou email para atualizar" }
    Erro 404: { "erro": "Usuário não encontrado" }

**DELETE /usuarios/:id** remove o usuário, desde que ele não tenha contas, categorias nem lançamentos.

    Resposta 200: { "mensagem": "Usuário removido" }
    Erro 400: { "erro": "O usuário possui contas, categorias ou lançamentos e não pode ser removido" }
    Erro 404: { "erro": "Usuário não encontrado" }

### Categorias

Todas as rotas de categorias exigem o header `x-user-id` e só enxergam as categorias do próprio usuário. O tipo da categoria é `receita` ou `despesa`. Só categorias de despesa podem ter `limitePercentual`, um número de 1 a 100 que representa o máximo da receita do mês que a categoria pode consumir.

**POST /categorias** cria uma categoria.

    Corpo: { "nome": "Lazer", "tipo": "despesa", "limitePercentual": 10 }
    Resposta 201: { "id": 1, "usuarioId": 1, "nome": "Lazer", "tipo": "despesa", "limitePercentual": 10 }
    Erro 400: { "erro": "Só categorias de despesa podem ter limite" }

**GET /categorias** lista as categorias do usuário.

    Resposta 200: [ { "id": 1, "usuarioId": 1, "nome": "Lazer", "tipo": "despesa", "limitePercentual": 10 } ]

**GET /categorias/:id** busca uma categoria.

    Resposta 200: { "id": 1, "usuarioId": 1, "nome": "Lazer", "tipo": "despesa", "limitePercentual": 10 }
    Erro 404: { "erro": "Categoria não encontrada" }

**PUT /categorias/:id** atualiza nome e/ou limite. Enviar `"limitePercentual": null` remove o limite. O tipo não pode ser alterado.

    Corpo: { "limitePercentual": 15 }
    Resposta 200: { "id": 1, "usuarioId": 1, "nome": "Lazer", "tipo": "despesa", "limitePercentual": 15 }

**DELETE /categorias/:id** remove a categoria, desde que ela não tenha lançamentos.

    Resposta 200: { "mensagem": "Categoria removida" }
    Erro 400: { "erro": "A categoria possui lançamentos e não pode ser removida" }

### Contas

Todas as rotas de contas exigem o header `x-user-id`. Cada usuário só enxerga as próprias contas.

**POST /contas** cria uma conta.

    Corpo: { "nome": "Carteira", "saldoInicial": 100 }
    Resposta 201: { "id": 1, "usuarioId": 1, "nome": "Carteira", "saldoInicial": 100 }
    Erro 400: { "erro": "nome é obrigatório" }

**GET /contas** lista as contas. **GET /contas/:id** busca uma conta (404 se não existir). **PUT /contas/:id** atualiza nome e/ou saldoInicial.

**DELETE /contas/:id** remove a conta, desde que não tenha lançamentos.

    Resposta 200: { "mensagem": "Conta removida" }
    Erro 400: { "erro": "A conta possui lançamentos e não pode ser removida" }

**GET /contas/:id/saldo** retorna o saldo: saldo inicial mais receitas menos despesas.

    Resposta 200: { "contaId": 1, "saldo": 320 }

**GET /contas/:id/extrato?de=2026-09-01&ate=2026-09-30** lista os lançamentos da conta no período.

    Resposta 200: { "contaId": 1, "de": "2026-09-01", "ate": "2026-09-30", "lancamentos": [ ... ] }
    Erro 400: { "erro": "Informe de e ate no formato AAAA-MM-DD" }

### Lançamentos

Todas as rotas de lançamentos exigem o header `x-user-id`. Um lançamento liga uma conta a uma categoria, e o `tipo` do lançamento deve ser igual ao tipo da categoria. Lançamentos não podem ser editados, apenas criados e removidos.

**POST /lancamentos** cria um lançamento. A `data` usa o formato AAAA-MM-DD e o `valor` deve ser um número maior que zero. A `descricao` é opcional.

    Corpo: { "contaId": 1, "categoriaId": 1, "tipo": "receita", "valor": 1000, "data": "2026-12-01", "descricao": "Salário" }
    Resposta 201: { "id": 1, "usuarioId": 1, "contaId": 1, "categoriaId": 1, "tipo": "receita", "valor": 1000, "data": "2026-12-01", "descricao": "Salário" }
    Erro 400: { "erro": "contaId, categoriaId, tipo, valor e data são obrigatórios" }
    Erro 400: { "erro": "Não há receita registrada neste mês para lançar despesas" }
    Erro 400: { "erro": "Reserva mínima de 20% da receita do mês não seria respeitada" }
    Erro 400: { "erro": "Limite da categoria Lazer excedido (máximo 10% da receita do mês)" }

**GET /lancamentos** lista os lançamentos do usuário. Aceita os filtros `contaId`, `categoriaId`, `tipo`, `de` e `ate`.

    Exemplo: GET /lancamentos?tipo=despesa&de=2026-12-01&ate=2026-12-31
    Resposta 200: [ { "id": 2, "usuarioId": 1, "contaId": 1, "categoriaId": 2, "tipo": "despesa", "valor": 50, "data": "2026-12-04", "descricao": "" } ]

**GET /lancamentos/:id** busca um lançamento.

    Erro 404: { "erro": "Lançamento não encontrado" }

**DELETE /lancamentos/:id** remove um lançamento.

    Resposta 200: { "mensagem": "Lançamento removido" }

### Resumo mensal

**GET /resumo?mes=2026-09** retorna o resumo do mês. Exige o header `x-user-id`.

    Resposta 200: { "mes": "2026-09", "receitas": 1000, "despesas": 300, "reservado": 700, "percentualReservado": 70, "despesasPorCategoria": { "Lazer": 100, "Mercado": 200 } }
    Erro 400: { "erro": "Informe mes no formato AAAA-MM" }

## Roteiro rápido de teste

1. `POST /usuarios` com `{ "nome": "Rafael", "email": "r@email.com" }` e anote o `id`.
2. Nos próximos passos, envie o header `x-user-id` com esse id.
3. `POST /categorias` com `{ "nome": "Salário", "tipo": "receita" }`.
4. `POST /categorias` com `{ "nome": "Lazer", "tipo": "despesa", "limitePercentual": 10 }`.
5. `POST /contas` com `{ "nome": "Carteira", "saldoInicial": 0 }`.
6. `POST /lancamentos` com a receita (categoria 1) e depois uma despesa (categoria 2).
7. `GET /resumo?mes=2026-12` e `GET /contas/1/saldo`.
