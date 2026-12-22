// Envoie une facture ou un fichier, seulement à la personne qui y a droit.
// Les fichiers sont dans l'espace de stockage R2 nommé FICHIERS.
import { json, session } from './_session.js';
import { fiche, liste } from './_client.js';
async function servir({ request, env }, corps) {
  const s = await session(env, request);
  if (!s) return json(401, { error: 'non connecté' });
  if (!env.FICHIERS) return json(503, { error: 'stockage non réglé' });
  const q = new URL(request.url).searchParams, n = q.get('n') || '';
  try {
    const c = await fiche(env, s);
    if (!c) return json(403, { error: 'aucune offre' });
    let choix;
    if (q.get('type') === 'facture') choix = c.factures.find(f => f.numero === n);
    else if (c.actif) choix = liste(await env.CLIENTS.get('telechargements', 'json')).find(f => f.id === n);
    const o = choix && choix.fichier && await env.FICHIERS[corps ? 'get' : 'head'](choix.fichier);
    if (!o) return json(404, { error: 'introuvable' });
    const nom = choix.fichier.split('/').pop().replace(/[^\w.-]/g, '_');
    return new Response(corps ? o.body : null, { headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(o.size), 'Content-Disposition': `attachment; filename="${nom}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return json(500, { error: 'lecture impossible' }); }
}
export const onRequestGet = c => servir(c, true);
export const onRequestHead = c => servir(c, false); // vérifie avant de lancer le téléchargement
