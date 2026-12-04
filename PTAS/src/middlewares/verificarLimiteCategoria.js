import * as lancamentosModel from '../models/lancamentos.model.js';
import * as categoriasModel from '../models/categorias.model.js';
import { responderErro } from '../utils/erros.js';

export async function verificarLimiteCategoria(req, res, next) {
  try {
    const { tipo, valor, data, categoriaId } = req.body;

    if (tipo !== 'despesa') {
      return next();
    }

    const categoria = await categoriasModel.buscarPorId(categoriaId);
    if (!categoria || !categoria.limitePercentual) {
      return next();
    }

    const mes = data.substring(0, 7);
    const todos = await lancamentosModel.buscarTodas({ usuarioId: req.usuario.id });
    const doMes = todos.filter(l => l.data.startsWith(mes));

    let receitas = 0;
    let gastoNaCategoria = 0;
    for (const l of doMes) {
      if (l.tipo === 'receita') {
        receitas = receitas + l.valor;
      } else if (l.categoriaId === categoriaId) {
        gastoNaCategoria = gastoNaCategoria + l.valor;
      }
    }

    if (receitas === 0) {
      return res.status(400).json({ erro: 'Não há receita registrada neste mês para aplicar o limite da categoria' });
    }

    const limite = (receitas * categoria.limitePercentual) / 100;
    if (gastoNaCategoria + valor > limite) {
      return res.status(400).json({
        erro: `Limite da categoria ${categoria.nome} excedido (máximo ${categoria.limitePercentual}% da receita do mês)`
      });
    }

    next();
  } catch (erro) {
    responderErro(res, erro);
  }
}
