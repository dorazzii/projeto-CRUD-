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