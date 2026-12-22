// Lit la fiche d'un client dans l'espace de stockage KV nommé CLIENTS (voir README.md).
export const liste = v => (Array.isArray(v) ? v : []);
export async function fiche(env, session) {
  if (!env.CLIENTS) return null;
  const c = await env.CLIENTS.get(session.id, 'json');
  if (!c || typeof c !== 'object' || !c.offre) return null;
  // « fin » est le dernier jour d'accès. Sans « fin », l'accès est à vie.
  const fin = c.fin ? Date.parse(c.fin + 'T23:59:59Z') : Infinity;
  return { ...c, factures: liste(c.factures), actif: fin >= Date.now() };
}
