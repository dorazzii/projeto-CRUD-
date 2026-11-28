import * as lancamentosModel from '../models/lancamentos.model.js';
import * as categoriasModel from '../models/categorias.model.js';
import { ErroNegocio } from '../utils/erros.js';
export async function resumoMensal(usuarioId, mes) {
 if (!mes || mes.length !== 7) {
 throw new ErroNegocio('Informe mes no formato AAAA-MM');
 }
 const todos = await lancamentosModel.buscarTodas({ usuarioId });
 const doMes = todos.filter(l => l.data.includes(mes));
 const categorias = await categoriasModel.buscarTodas({ usuarioId });
 let receitas = 0;
 let despesas = 0;
 const despesasPorCategoria = {};
 for (const l of doMes) {
 if (l.tipo === 'receita') {
 receitas = receitas + l.valor;
 } else {
 despesas = despesas + l.valor;
 const categoria = categorias.find(c => c.id === l.categoriaId);
 const nome = categoria ? categoria.nome : 'Sem categoria';
 despesasPorCategoria[nome] = (despesasPorCategoria[nome] || 0) + l.valor;
 }
 }
 const reservado = receitas - despesas;
 return {
 mes,
 receitas,
 despesas,
 reservado,
 percentualReservado: receitas ? (reservado / receitas) * 100 : 0,
 despesasPorCategoria
 };
}
