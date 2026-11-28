import express from 'express';
import { logger } from './middlewares/logger.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';
import contasRoutes from './routes/contas.routes.js';
import lancamentosRoutes from './routes/lancamentos.routes.js';
import resumoRoutes from './routes/resumo.routes.js';
const app = express();
app.use(express.json());
app.use(logger);
app.get('/', (req, res) => {
  res.send('API de Controle Financeiro no ar');
});
app.use('/usuarios', usuariosRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/contas', contasRoutes);
app.use('/lancamentos', lancamentosRoutes);
app.use('/resumo', resumoRoutes);
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});
export default app;