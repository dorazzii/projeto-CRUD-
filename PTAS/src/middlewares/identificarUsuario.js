import * as usuariosService from '../services/usuarios.service.js';
import { ErroNegocio, responderErro } from '../utils/erros.js';
export async function identificarUsuario(req, res, next) {
 try {
 const id = parseInt(req.headers['x-user-id']);
 req.usuario = await usuariosService.buscarPorId(id);
 next();
 } catch (erro) {
 if (erro instanceof ErroNegocio) {
 return res.status(400).json({ erro: 'Envie o header x-user-id com um usuário válido' });
 }
 responderErro(res, erro);
 }
}