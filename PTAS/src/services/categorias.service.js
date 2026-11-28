import * as categoriasModel from '../models/categorias.model.js';
import * as lancamentosModel from '../models/lancamentos.model.js';
import { ErroNegocio } from '../utils/erros.js';
function limiteInvalido(limitePercentual) {
    return typeof limitePercentual !== 'number' || limitePercentual <= 0 || limitePercentual > 100;
}
async function buscarDoUsuario(usuarioId, id) {
    const categoria = await categoriasModel.buscarPorId(id);
    if (!categoria || categoria.usuarioId !== usuarioId) {
        throw new ErroNegocio('Categoria não encontrada', 'naoEncontrado');
    }
    return categoria;
}
export async function criar(usuarioId, { nome, tipo, limitePercentual }) {
    if (!nome || (tipo !== 'receita' && tipo !== 'despesa')) {
        throw new ErroNegocio('nome e tipo (receita ou despesa) são obrigatórios');
    }
    if (limitePercentual !== undefined) {
        if (tipo !== 'despesa') {
            throw new ErroNegocio('Só categorias de despesa podem ter limite');
        }
        if (limiteInvalido(limitePercentual)) {
            throw new ErroNegocio('limitePercentual deve ser um número entre 1 e 100');
        }
    }
    return categoriasModel.inserir({ usuarioId, nome, tipo, limitePercentual: limitePercentual || null });
}
export async function listar(usuarioId) {
    return categoriasModel.buscarTodas({ usuarioId });
}
export async function buscar(usuarioId, id) {
    return buscarDoUsuario(usuarioId, id);
}
export async function atualizar(usuarioId, id, { nome, limitePercentual }) {
    const categoria = await buscarDoUsuario(usuarioId, id);
    const campos = {};
    if (limitePercentual !== undefined) {
        if (categoria.tipo !== 'despesa') {
            throw new ErroNegocio('Só categorias de despesa podem ter limite');
        }
        if (limitePercentual !== null && limiteInvalido(limitePercentual)) {
            throw new ErroNegocio('limitePercentual deve ser um número entre 1 e 100 (ou null para remover)');
        }
        campos.limitePercentual = limitePercentual;
    }
    if (nome) {
        campos.nome = nome;
    }
    return categoriasModel.atualizar(categoria.id, campos);
}
export async function remover(usuarioId, id) {
    const categoria = await buscarDoUsuario(usuarioId, id);
    const emUso = await lancamentosModel.buscarTodas({ categoriaId: categoria.id });
    if (emUso.length > 0) {
        throw new ErroNegocio('A categoria possui lançamentos e não pode ser removida');
    }
    await categoriasModel.remover(categoria.id);
}
