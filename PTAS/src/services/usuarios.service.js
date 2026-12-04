import * as contasModel from '../models/contas.model.js';
import * as categoriasModel from '../models/categorias.model.js';
import * as lancamentosModel from '../models/lancamentos.model.js';
import * as usuariosModel from '../models/usuarios.model.js';
import { ErroNegocio } from '../utils/erros.js';
export async function criar({ nome, email }) {
    if (!nome || !email) {
        throw new ErroNegocio('nome e email são obrigatórios');
    }
    return usuariosModel.inserir({ nome, email });
}
export async function listar() {
    return usuariosModel.buscarTodas();
}
export async function buscarPorId(id) {
    const usuario = await usuariosModel.buscarPorId(id);
    if (!usuario) {
        throw new ErroNegocio('Usuário não encontrado', 'naoEncontrado');
    }
    return usuario;
}
export async function remover(id) {
    const usuario = await buscarPorId(id);
    const contas = await contasModel.buscarTodas({ usuarioId: usuario.id });
    const categorias = await categoriasModel.buscarTodas({ usuarioId: usuario.id });
    const lancamentos = await lancamentosModel.buscarTodas({ usuarioId: usuario.id });
    if (contas.length > 0 || categorias.length > 0 || lancamentos.length > 0) {
        throw new ErroNegocio('O usuário possui contas, categorias ou lançamentos e não pode ser removido');
    }
    await usuariosModel.remover(usuario.id);
}