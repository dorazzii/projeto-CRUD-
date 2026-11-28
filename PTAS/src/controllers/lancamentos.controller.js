src / controllers / lancamentos.controller.js
import * as lancamentosService from '../services/lancamentos.service.js';
import { responderErro } from '../utils/erros.js';
export async function criarLancamento(req, res) {
  try {
    const lancamento = await lancamentosService.criar(req.usuario.id, req.body || {});
    res.status(201).json(lancamento);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function listarLancamentos(req, res) {
  try {
    const lancamentos = await lancamentosService.listar(req.usuario.id, req.query);
    res.json(lancamentos);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function buscarLancamento(req, res) {
  try {
    const lancamento = await lancamentosService.buscar(req.usuario.id, parseInt(req.params.id));
    res.json(lancamento);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function apagarLancamento(req, res) {
  try {
    await lancamentosService.remover(req.usuario.id, parseInt(req.params.id));
    res.json({ mensagem: 'Lançamento removido' });
  } catch (erro) {
    responderErro(res, erro);
  }
}