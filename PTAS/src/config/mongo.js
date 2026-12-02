import { MongoClient } from 'mongodb';
let client;
let db;
export async function conectar() {
 client = new MongoClient(process.env.MONGODB_URI);
 await client.connect();
 db = client.db(process.env.MONGO_DB);
 console.log(`MongoDB conectado ao banco ${process.env.MONGO_DB}`);
}
export function colecao(nome) {
 if (!db) {
 throw new Error('MongoDB nao conectado. Chame conectar() antes de usar as colecoes.');
 }
 return db.collection(nome);
}
export async function proximoId(col) {
 const documentos = await col.find({}, { projection: { _id: 0, id: 1 } }).toArray();
 let maior = 0;
 for (const d of documentos) {
 if (d.id > maior) {
 maior = d.id;
 }
 }
 return maior + 1;
}
