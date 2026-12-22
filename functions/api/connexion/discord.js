// Bouton « Continuer avec Discord » : envoie le client sur la page d'autorisation de Discord.
import { aller, cookie, hasard, pret } from '../_session.js';
export async function onRequestGet({ request, env }) {
  if (!pret(env) || !env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET) return aller(request, 'client-indispo');
  const state = hasard(), u = new URL('https://discord.com/oauth2/authorize');
  u.search = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: 'code', scope: 'identify', state, redirect_uri: new URL('/api/connexion/retour', request.url).href });
  return new Response(null, { status: 302, headers: { Location: u.href, 'Set-Cookie': cookie('__Host-etat', state, 600), 'Cache-Control': 'no-store' } });
}
