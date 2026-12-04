import express from 'express';
import { criarUsuario, listarUsuarios, buscarUsuario, atualizarUsuario, apagarUsuario } from '../controllers/usuarios.controller.js';

const router = express.Router();

router.post('/', criarUsuario);
router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);
router.delete('/:id', apagarUsuario);
router.put('/:id', atualizarUsuario);

export default router;