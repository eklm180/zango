// Reçoit un ticket du site et l'envoie dans un salon Discord.
// Réglage : variable secrète DISCORD_WEBHOOK dans Cloudflare Pages (voir README.md).
const CATEGORIES = { licence: 'Problème de licence', facture: 'Facture', script: 'Script', autre: 'Autre' };
// nom du champ : [titre affiché, longueur maximum]
const CHAMPS = {
  dis: ['Discord', 40], srv: ['Serveur', 60], off: ['Offre', 30], num: ['Date ou facture', 60],
  l4: ['Fin de la clé', 4], dep: ['Depuis', 60], scr: ['Script', 60], chg: ['Changement récent', 160],
  err: ['Erreur', 1000], stp: ['Étapes', 1000],
};
const LONGS = ['chg', 'err', 'stp'];
const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const texte = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const reference = () => 'VS-' + [...crypto.getRandomValues(new Uint8Array(6))].map(n => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[n % 32]).join('');

export async function onRequestPost({ request, env }) {
  if (!env.DISCORD_WEBHOOK) return json(503, { error: 'Webhook non réglé' });
  const origine = request.headers.get('Origin');
  if (origine && origine !== new URL(request.url).origin) return json(403, { error: 'Origine refusée' });
  if (Number(request.headers.get('Content-Length') || 0) > 20000) return json(413, { error: 'Ticket trop long' });

  let d;
  try { d = await request.json(); } catch { return json(400, { error: 'Format invalide' }); }
  if (!d || typeof d !== 'object') return json(400, { error: 'Format invalide' });
  const ref = reference();
  if (d.web) return json(200, { ref }); // champ invisible rempli : c'est un robot, on ignore

  const sujet = texte(d.suj, 100), description = texte(d.des, 2400);
  if (!Object.hasOwn(CATEGORIES, d.categorie) || texte(d.dis, 40).length < 2 || sujet.length < 3 || description.length < 20) {
    return json(400, { error: 'Il manque des informations' });
  }
  const fields = Object.entries(CHAMPS)
    .map(([k, [name, max]]) => ({ name, value: texte(d[k], max), inline: !LONGS.includes(k) }))
    .filter(f => f.value);
  if (d.ko === true) fields.push({ name: 'Serveur hors ligne', value: 'Oui', inline: true });

  try {
    const r = await fetch(env.DISCORD_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        allowed_mentions: { parse: [] }, // personne ne peut faire un @everyone depuis le site
        embeds: [{ title: `${ref} | ${CATEGORIES[d.categorie]} | ${sujet}`, description, color: d.ko === true ? 0xc0182b : 0x3b2ff2, fields, timestamp: new Date().toISOString() }],
      }),
    });
    if (!r.ok) return json(502, { error: 'Discord a refusé le ticket' });
  } catch { return json(502, { error: 'Discord ne répond pas' }); }
  return json(200, { ref });
}
