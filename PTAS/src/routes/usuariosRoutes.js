import express from 'express';
import { criarUsuario, listarUsuarios, buscarUsuario, apagarUsuario } from '../controllers/usuarios.controller.js';

const router = express.Router();

router.post('/', criarUsuario);
router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);
router.delete('/:id', apagarUsuario);

export default router;