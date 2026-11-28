import 'dotenv/config';
import app from './app.js';
import { conectar } from './config/mongo.js';
const PORT = 3000;
async function iniciar() {
 try {
 await conectar();
 app.listen(PORT, () => {
 console.log(`Servidor rodando em http://localhost:${PORT}`);
 });
 } catch (erro) {
 console.error('Falha ao iniciar o servidor:', erro.message);
 process.exit(1);
 }
}
iniciar();
