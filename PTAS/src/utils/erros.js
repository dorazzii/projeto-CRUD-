src/utils/erros.js
export class ErroNegocio extends Error {
 constructor(mensagem, tipo = 'validacao') {
 super(mensagem);
 this.tipo = tipo;
 }
}
export function responderErro(res, erro) {
 if (erro instanceof ErroNegocio) {
 const status = erro.tipo === 'naoEncontrado' ? 404 : 400;
 return res.status(status).json({ erro: erro.message });
 }
 console.error(erro);
 res.status(500).json({ erro: 'Erro interno do servidor' });
}