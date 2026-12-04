import * as usuariosService from '../services/usuarios.service.js';
import { ErroNegocio, responderErro } from '../utils/erros.js';

export async function identificarUsuario(req, res, next) {
  const cabecalho = req.headers['x-user-id'];

  if (cabecalho === undefined) {
    return res.status(400).json({ erro: 'O header x-user-id não chegou na API' });
  }

  const id = parseInt(cabecalho);
  if (Number.isNaN(id)) {
    return res.status(400).json({ erro: `x-user-id inválido: "${cabecalho}". Envie só o número` });
  }

  try {
    req.usuario = await usuariosService.buscarPorId(id);
    next();
  } catch (erro) {
    if (erro instanceof ErroNegocio) {
      return res.status(400).json({ erro: `Não existe usuário com id ${id}. Crie um em POST /usuarios` });
    }
    responderErro(res, erro);
  }
}
