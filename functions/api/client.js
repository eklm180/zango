// Tout ce que l'espace client affiche pour la personne connectée.
import { json, session } from './_session.js';
import { fiche, liste } from './_client.js';
export async function onRequestGet({ request, env }) {
  const s = await session(env, request);
  if (!s) return json(401, { error: 'non connecté' });
  const base = { nom: s.nom, pseudo: s.pseudo || '', id: s.id, client: null, factures: [], maj: [], fichiers: [] };
  try {
    const c = await fiche(env, s);
    if (!c) return json(200, base);
    const [maj, fichiers] = await Promise.all([env.CLIENTS.get('mises-a-jour', 'json'), env.CLIENTS.get('telechargements', 'json')]);
    return json(200, {
      ...base,
      client: { offre: String(c.offre), fin: c.fin || '', actif: c.actif },
      factures: c.factures.map(f => ({ numero: f.numero, date: f.date, montant: f.montant, statut: f.statut || '', pdf: !!f.fichier })),
      maj: liste(maj),
      fichiers: c.actif ? liste(fichiers).map(f => ({ id: f.id, nom: f.nom, version: f.version, date: f.date, taille: f.taille })) : [],
    });
  } catch { return json(500, { ...base, error: 'fiche illisible' }); }
}
