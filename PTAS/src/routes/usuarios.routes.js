import express from 'express';
import { criarUsuario, listarUsuarios, buscarUsuario } from '../controllers/usuarios.controller.js';

const router = express.Router();

router.post('/', criarUsuario);
router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);

export default router;