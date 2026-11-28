import express from 'express';
import { identificarUsuario } from '../middlewares/identificarUsuario.js';
import {
 criarLancamento,
 listarLancamentos,
 buscarLancamento,
 apagarLancamento
} from '../controllers/lancamentos.controller.js';
const router = express.Router();
router.post('/', identificarUsuario, criarLancamento);
router.get('/', identificarUsuario, listarLancamentos);
router.get('/:id', identificarUsuario, buscarLancamento);
router.delete('/:id', identificarUsuario, apagarLancamento);
export default router;
