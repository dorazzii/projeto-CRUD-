import * as categoriasService from '../services/categorias.service.js';
import { responderErro } from '../utils/erros.js';
export async function criarCategoria(req, res) {
  try {
    const categoria = await categoriasService.criar(req.usuario.id, req.body || {});
    res.status(201).json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function listarCategorias(req, res) {
  try {
    const categorias = await categoriasService.listar(req.usuario.id);
    res.json(categorias);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function buscarCategoria(req, res) {
  try {
    const categoria = await categoriasService.buscar(req.usuario.id, parseInt(req.params.id));
    res.json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function atualizarCategoria(req, res) {
  try {
    const categoria = await categoriasService.atualizar(req.usuario.id, parseInt(req.params.id), req.body || {});
    res.json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function apagarCategoria(req, res) {
  try {
    await categoriasService.remover(req.usuario.id, parseInt(req.params.id));
    res.json({ mensagem: 'Categoria removida' });
  } catch (erro) {
    responderErro(res, erro);
  }
}