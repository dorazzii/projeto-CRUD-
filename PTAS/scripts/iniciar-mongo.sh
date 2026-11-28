#!/bin/bash
# inicia o container do mongodb (cria se nao existir) e espera ele ficar pronto
if [ ! -f .env ]; then
 echo "arquivo .env nao encontrado. crie o .env na raiz do projeto (veja o README)."
 exit 1
fi
set -a
source .env
set +a
NOME_CONTAINER="mongo-controle-financeiro"
if [ -z "$(docker ps -q -f "name=^${NOME_CONTAINER}$")" ]; then
 if [ -n "$(docker ps -aq -f "name=^${NOME_CONTAINER}$")" ]; then
 echo "iniciando o container existente..."
 docker start "$NOME_CONTAINER" > /dev/null
 else
 echo "criando o container do mongodb..."
 docker run -d \
 --name "$NOME_CONTAINER" \
 -p 27017:27017 \
 -e MONGO_INITDB_ROOT_USERNAME="$MONGO_USER" \
 -e MONGO_INITDB_ROOT_PASSWORD="$MONGO_PASSWORD" \
 -e MONGO_INITDB_DATABASE="$MONGO_DB" \
 -v mongo-controle-financeiro-dados:/data/db \
 mongo:7 > /dev/null
 fi
else
 echo "o container ja esta rodando"
fi
echo "aguardando o mongodb ficar pronto..."
for i in $(seq 1 30); do
 if docker exec "$NOME_CONTAINER" mongosh --quiet --eval "db.adminCommand('ping').ok" > /dev/null 2>&1; then
 echo "mongodb pronto"
 exit 0
 fi
 sleep 1
done
echo "o mongodb nao respondeu em 30 segundos"
exit 1