// Retour de Discord : vérifie la demande, lit le pseudo et ouvre la session.
import { aller, cookie, lireCookie, ouvrir, pret } from '../_session.js';
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), code = u.searchParams.get('code'), state = u.searchParams.get('state'), fin = cookie('__Host-etat', '', 0);
  if (!pret(env) || !code || !state || state !== lireCookie(request, '__Host-etat')) return aller(request, 'client-erreur', [fin]);
  try {
    const r = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code, redirect_uri: u.origin + '/api/connexion/retour' }),
    });
    if (!r.ok) throw 0;
    const { access_token } = await r.json();
    const m = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${access_token}` } });
    if (!m.ok) throw 0;
    const d = await m.json();
    if (!d.id) throw 0;
    return aller(request, 'client', [fin, await ouvrir(env, { id: 'discord:' + d.id, nom: String(d.global_name || d.username).slice(0, 40), pseudo: String(d.username).slice(0, 40) })]);
  } catch { return aller(request, 'client-erreur', [fin]); }
}
