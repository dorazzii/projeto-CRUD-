import * as resumoService from '../services/resumo.service.js';
import { responderErro } from '../utils/erros.js';
export async function resumoMensal(req, res) {
 try {
 const resumo = await resumoService.resumoMensal(req.usuario.id, req.query.mes);
 res.json(resumo);
 } catch (erro) {
 responderErro(res, erro);
 }
}