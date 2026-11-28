# API de Controle Financeiro Pessoal

Trabalho de Programação e Técnicas para Aplicações Servidor 3.

**Equipe:** Rafael de Almeida Souza Rodrigues e Henrique Dorazzi dos Reis

**Tema:** Controle financeiro pessoal

## Problema

Saber para onde o dinheiro está indo. Muita gente se surpreende ao somar, no fim do mês, quanto gasta em delivery ou assinaturas. Sem registro, o dinheiro simplesmente "some".

## Como rodar
Requisitos: Node.js 18 ou superior e Docker.
Crie um arquivo `.env` na raiz do projeto (ele não vai para o repositório):
 MONGO_USER=admin
 MONGO_PASSWORD=senha_dev_123
 MONGO_DB=controle_financeiro
 MONGODB_URI=mongodb://admin:senha_dev_123@localhost:27017/controle_financeiro?authSource=admin
Depois:
 npm install
 npm run dev
O `npm run dev` inicia sozinho o container do MongoDB e depois o servidor em
http://localhost:3000. Para rodar sem reiniciar a cada alteração, use `npm start`.
Para parar o banco, use `npm run db:stop`.

## Estrutura
 src/
 server.js sobe o servidor (listen) e conecta ao MongoDB
 app.js configura o Express e chama as rotas
 config/ conexão com o MongoDB
 routes/ qual URL chama qual controller
 controllers/ lê a requisição, chama o service e monta a resposta
 services/ regras de negócio e validações
 models/ acesso ao banco: inserir, buscarTodas, buscarPorId, atualizar, remover
 middlewares/ logger e identificação do usuário
 utils/ erros de negócio
 scripts/
 iniciar-mongo.sh inicia o container do MongoDB
O fluxo de uma requisição é routes, controllers, services e models.

## Banco de dados
Os dados ficam no MongoDB, em um container Docker com volume, então continuam existindo
quando o servidor reinicia. As coleções são `usuarios`, `contas`, `categorias` e `lancamentos`.

## Identificação do usuário

Não há login. As rotas de contas, categorias e lançamentos exigem o header `x-user-id` com o id de um usuário criado em `POST /usuarios`. Cada usuário só enxerga os próprios dados. Sem o header, ou com um id inexistente, a resposta é:

    Erro 400: { "erro": "Envie o header x-user-id com um usuário válido" }

## Regras de negócio

1. **Limite de gastos por categoria:** cada categoria de despesa pode ter um limite, em percentual da receita do mês (por exemplo, lazer no máximo 10%). Uma despesa que faria a categoria passar desse limite é recusada.
2. **Reserva mínima:** as despesas do mês não podem passar de 80% da receita, garantindo no mínimo 20% de reserva.

## Endpoints

### Usuários

**POST /usuarios** cria um usuário.

    Corpo: { "nome": "Henrique", "email": "h@email.com" }
    Resposta 201: { "id": 1, "nome": "Henrique", "email": "h@email.com" }
    Erro 400: { "erro": "nome e email são obrigatórios" }

**GET /usuarios** lista os usuários.

    Resposta 200: [ { "id": 1, "nome": "Henrique", "email": "h@email.com" } ]

**GET /usuarios/:id** busca um usuário.

    Resposta 200: { "id": 1, "nome": "Henrique", "email": "h@email.com" }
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

**PUT /categorias/:id** atualiza nome e/ou limite. Enviar `"limitePercentual": null` remove o limite.

    Corpo: { "limitePercentual": 15 }
    Resposta 200: { "id": 1, "usuarioId": 1, "nome": "Lazer", "tipo": "despesa", "limitePercentual": 15 }

**DELETE /categorias/:id** remove a categoria, desde que ela não tenha lançamentos.

    Resposta 200: { "mensagem": "Categoria removida" }
    Erro 400: { "erro": "A categoria possui lançamentos e não pode ser removida" }

### Resumo mensal

**GET /resumo?mes=2026-09** retorna o resumo do mês. Exige o header `x-user-id`.

    Resposta 200: { "mes": "2026-09", "receitas": 1000, "despesas": 300, "reservado": 700, "percentualReservado": 70, "despesasPorCategoria": { "Lazer": 100, "Mercado": 200 } }
    Erro 400: { "erro": "Informe mes no formato AAAA-MM" }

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