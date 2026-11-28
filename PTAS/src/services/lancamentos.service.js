import * as lancamentosModel from '../models/lancamentos.model.js';
import * as contasModel from '../models/contas.model.js';
import * as categoriasModel from '../models/categorias.model.js';
import { ErroNegocio } from '../utils/erros.js';
async function validarCorpo(usuarioId, { contaId, categoriaId, tipo, valor, data }) {
    const conta = await contasModel.buscarPorId(contaId);
    if (!conta || conta.usuarioId !== usuarioId) {
        throw new ErroNegocio('Conta não encontrada');
    }
    const categoria = await categoriasModel.buscarPorId(categoriaId);
    if (!categoria || categoria.usuarioId !== usuarioId) {
        throw new ErroNegocio('Categoria não encontrada');
    }
    if (tipo !== categoria.tipo) {
        throw new ErroNegocio('O tipo do lançamento deve ser igual ao tipo da categoria');
    }
    if (typeof valor !== 'number' || valor <= 0) {
        throw new ErroNegocio('valor deve ser um número maior que zero');
    }
    if (typeof data !== 'string' || data.length !== 10) {
        throw new ErroNegocio('data deve estar no formato AAAA-MM-DD');
    }
    return categoria;
}
async function verificarRegras(usuarioId, categoria, valor, data) {
    // pega "2026-09" de "2026-09-10"
    const mes = data.substring(0, 7);
    const todos = await lancamentosModel.buscarTodas({ usuarioId });
    const doMes = todos.filter(l => l.data.includes(mes));
    let receitas = 0;
    let despesas = 0;
    let gastoNaCategoria = 0;
    for (const l of doMes) {
        if (l.tipo === 'receita') {
            receitas = receitas + l.valor;
        } else {
            despesas = despesas + l.valor;
            if (l.categoriaId === categoria.id) {
                gastoNaCategoria = gastoNaCategoria + l.valor;
            }
        }
    }
    if (receitas === 0) {
        throw new ErroNegocio('Não há receita registrada neste mês');
    }
    // regra 2: reserva mínima de 20% => despesas no máximo 80% da receita
    if (despesas + valor > receitas * 0.8) {
        throw new ErroNegocio('É obrigatório reservar no mínimo 20% da receita do mês');
    }
    // regra 1: limite de gasto da categoria (% da receita do mês)
    if (categoria.limitePercentual) {
        const limite = (receitas * categoria.limitePercentual) / 100;
        if (gastoNaCategoria + valor > limite) {
            throw new ErroNegocio(
                `Limite da categoria ${categoria.nome} excedido (máximo ${categoria.limitePercentual}% da receita do mês)`
            );
        }
    }
}
async function buscarDoUsuario(usuarioId, id) {
    const lancamento = await lancamentosModel.buscarPorId(id);
    if (!lancamento || lancamento.usuarioId !== usuarioId) {
        throw new ErroNegocio('Lançamento não encontrado', 'naoEncontrado');
    }
    return lancamento;
}
export async function criar(usuarioId, corpo) {
    const categoria = await validarCorpo(usuarioId, corpo);
    if (corpo.tipo === 'despesa') {
        await verificarRegras(usuarioId, categoria, corpo.valor, corpo.data);
    }
    const { contaId, categoriaId, tipo, valor, data, descricao } = corpo;
    return lancamentosModel.inserir({
        usuarioId,
        contaId,
        categoriaId,
        tipo,
        valor,
        data,
        descricao: descricao || ''
    });
}
export async function listar(usuarioId, { contaId, categoriaId, tipo, de, ate }) {
    let lista = await lancamentosModel.buscarTodas({ usuarioId });
    if (contaId) lista = lista.filter(l => l.contaId === parseInt(contaId));
    if (categoriaId) lista = lista.filter(l => l.categoriaId === parseInt(categoriaId));
    if (tipo) lista = lista.filter(l => l.tipo === tipo);
    if (de) lista = lista.filter(l => l.data >= de);
    if (ate) lista = lista.filter(l => l.data <= ate);
    return lista;
}
export async function buscar(usuarioId, id) {
    return buscarDoUsuario(usuarioId, id);
}
export async function remover(usuarioId, id) {
    const lancamento = await buscarDoUsuario(usuarioId, id);
    await lancamentosModel.remover(lancamento.id);
}