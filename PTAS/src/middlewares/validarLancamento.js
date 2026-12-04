import * as contasModel from '../models/contas.model.js';
import * as categoriasModel from '../models/categorias.model.js';
import { responderErro } from '../utils/erros.js';

export async function validarLancamento(req, res, next) {
  try {
    const { contaId, categoriaId, tipo, valor, data } = req.body || {};

    if (contaId === undefined || categoriaId === undefined || !tipo || valor === undefined || !data) {
      return res.status(400).json({ erro: 'contaId, categoriaId, tipo, valor e data são obrigatórios' });
    }

    const conta = await contasModel.buscarPorId(contaId);
    if (!conta || conta.usuarioId !== req.usuario.id) {
      return res.status(400).json({ erro: 'Conta não encontrada' });
    }

    const categoria = await categoriasModel.buscarPorId(categoriaId);
    if (!categoria || categoria.usuarioId !== req.usuario.id) {
      return res.status(400).json({ erro: 'Categoria não encontrada' });
    }

    if (tipo !== 'receita' && tipo !== 'despesa') {
      return res.status(400).json({ erro: 'tipo deve ser receita ou despesa' });
    }

    if (tipo !== categoria.tipo) {
      return res.status(400).json({ erro: 'O tipo do lançamento deve ser igual ao tipo da categoria' });
    }

    if (typeof valor !== 'number' || !(valor > 0)) {
      return res.status(400).json({ erro: 'valor deve ser um número maior que zero' });
    }

    const dataValida = typeof data === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(data)
      && !Number.isNaN(new Date(data).getTime())
      && new Date(data).toISOString().slice(0, 10) === data;
    if (!dataValida) {
      return res.status(400).json({ erro: 'data deve estar no formato AAAA-MM-DD' });
    }

    next();
  } catch (erro) {
    responderErro(res, erro);
  }
}
