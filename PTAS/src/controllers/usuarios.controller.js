import * as usuariosService from '../services/usuarios.service.js';
import { responderErro } from '../utils/erros.js';
export async function criarUsuario(req, res) {
  try {
    const usuario = await usuariosService.criar(req.body || {});
    res.status(201).json(usuario);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function listarUsuarios(req, res) {
  try {
    const usuarios = await usuariosService.listar();
    res.json(usuarios);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function buscarUsuario(req, res) {
  try {
    const usuario = await usuariosService.buscarPorId(parseInt(req.params.id));
    res.json(usuario);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function atualizarUsuario(req, res) {
  try {
    const usuario = await usuariosService.atualizar(parseInt(req.params.id), req.body || {});
    res.json(usuario);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function apagarUsuario(req, res) {
  try {
    await usuariosService.remover(parseInt(req.params.id));
    res.json({ mensagem: 'Usuário removido' });
  } catch (erro) {
    responderErro(res, erro);
  }
}
