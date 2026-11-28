import * as contasModel from '../models/contas.model.js';
import * as lancamentosModel from '../models/lancamentos.model.js';
import { ErroNegocio } from '../utils/erros.js';
async function buscarDoUsuario(usuarioId, id) {
    const conta = await contasModel.buscarPorId(id);
    if (!conta || conta.usuarioId !== usuarioId) {
        throw new ErroNegocio('Conta não encontrada', 'naoEncontrado');
    }
    return conta;
}
export async function criar(usuarioId, { nome, saldoInicial }) {
    if (!nome) {
        throw new ErroNegocio('nome é obrigatório');
    }
    if (saldoInicial !== undefined && typeof saldoInicial !== 'number') {
        throw new ErroNegocio('saldoInicial deve ser um número');
    }
    return contasModel.inserir({ usuarioId, nome, saldoInicial: saldoInicial || 0 });
}
export async function listar(usuarioId) {
    return contasModel.buscarTodas({ usuarioId });
}
export async function buscar(usuarioId, id) {
    return buscarDoUsuario(usuarioId, id);
}
export async function atualizar(usuarioId, id, { nome, saldoInicial }) {
    const conta = await buscarDoUsuario(usuarioId, id);
    if (saldoInicial !== undefined && typeof saldoInicial !== 'number') {
        throw new ErroNegocio('saldoInicial deve ser um número');
    }
    const campos = {};
    if (nome) {
        campos.nome = nome;
    }
    if (saldoInicial !== undefined) {
        campos.saldoInicial = saldoInicial;
    }
    return contasModel.atualizar(conta.id, campos);
}
export async function remover(usuarioId, id) {
    const conta = await buscarDoUsuario(usuarioId, id);
    const lancamentos = await lancamentosModel.buscarTodas({ contaId: conta.id });
    if (lancamentos.length > 0) {
        throw new ErroNegocio('A conta possui lançamentos e não pode ser removida');
    }
    await contasModel.remover(conta.id);
}
export async function saldo(usuarioId, id) {
    const conta = await buscarDoUsuario(usuarioId, id);
    const lancamentos = await lancamentosModel.buscarTodas({ contaId: conta.id });
    let saldoAtual = conta.saldoInicial;
    for (const l of lancamentos) {
        if (l.tipo === 'receita') {
            saldoAtual = saldoAtual + l.valor;
        } else {
            saldoAtual = saldoAtual - l.valor;
        }
    }
    return { contaId: conta.id, saldo: saldoAtual };
}
export async function extrato(usuarioId, id, de, ate) {
    const conta = await buscarDoUsuario(usuarioId, id);
    if (!de || !ate) {
        throw new ErroNegocio('Informe de e ate no formato AAAA-MM-DD');
    }
    const lancamentos = await lancamentosModel.buscarTodas({ contaId: conta.id });
    const doPeriodo = lancamentos.filter(l => l.data >= de && l.data <= ate);
    return { contaId: conta.id, de, ate, lancamentos: doPeriodo };
}