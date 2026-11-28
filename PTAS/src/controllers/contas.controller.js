import * as contasService from '../services/contas.service.js';
import { responderErro } from '../utils/erros.js';
export async function criarConta(req, res) {
  try {
    const conta = await contasService.criar(req.usuario.id, req.body || {});
    res.status(201).json(conta);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function listarContas(req, res) {
  try {
    const contas = await contasService.listar(req.usuario.id);
    res.json(contas);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function buscarConta(req, res) {
  try {
    const conta = await contasService.buscar(req.usuario.id, parseInt(req.params.id));
    res.json(conta);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function atualizarConta(req, res) {
  try {
    const conta = await contasService.atualizar(req.usuario.id, parseInt(req.params.id), req.body || {});
    res.json(conta);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function apagarConta(req, res) {
  try {
    await contasService.remover(req.usuario.id, parseInt(req.params.id));
    res.json({ mensagem: 'Conta removida' });
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function saldoDaConta(req, res) {
  try {
    const saldo = await contasService.saldo(req.usuario.id, parseInt(req.params.id));
    res.json(saldo);
  } catch (erro) {
    responderErro(res, erro);
  }
}
export async function extratoDaConta(req, res) {
  try {
    const { de, ate } = req.query;
    const extrato = await contasService.extrato(req.usuario.id, parseInt(req.params.id), de, ate);
    res.json(extrato);
  } catch (erro) {
    responderErro(res, erro);
  }
}