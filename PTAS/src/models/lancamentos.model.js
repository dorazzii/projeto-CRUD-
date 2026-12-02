import { colecao, proximoId } from '../config/mongo.js';
const NOME_COLECAO = 'lancamentos';
const SEM_OBJECT_ID = { projection: { _id: 0 } };
export async function inserir(dados) {
 const col = colecao(NOME_COLECAO);
 const id = await proximoId(col);
 const documento = { id, ...dados };
 await col.insertOne({ ...documento });
 return documento;
}
export async function buscarTodas(filtro = {}) {
 return colecao(NOME_COLECAO).find(filtro, SEM_OBJECT_ID).toArray();
}
export async function buscarPorId(id) {
 return colecao(NOME_COLECAO).findOne({ id }, SEM_OBJECT_ID);
}
export async function atualizar(id, campos) {
 const resultado = await colecao(NOME_COLECAO).updateOne({ id }, { $set: campos });
 if (resultado.matchedCount === 0) {
 return null;
 }
 return buscarPorId(id);
}
export async function remover(id) {
 const resultado = await colecao(NOME_COLECAO).deleteOne({ id });
 return resultado.deletedCount > 0;
} 
