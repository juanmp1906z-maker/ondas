/* Entrada del repetidor por pages.dev. Desde Ecuador, las direcciones workers.dev entran a Cloudflare por Buenos Aires o Miami y las pages.dev por Quito,
   así que el juego llega por aquí y todo lo demás (pases, salas y límites) lo hace repetidor/index.js. */
export default { fetch: (req, env) => env.REPETIDOR.fetch(req) };
