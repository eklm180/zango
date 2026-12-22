// Lien reçu par e-mail : ouvre la session s'il est encore valable.
import { aller, ouvrir, pret, verifier } from '../_session.js';
export async function onRequestGet({ request, env }) {
  const d = pret(env) && await verifier(env, 'lien', new URL(request.url).searchParams.get('t'));
  if (!d) return aller(request, 'client-expire');
  return aller(request, 'client', [await ouvrir(env, { id: 'email:' + d.email, nom: d.email.split('@')[0].slice(0, 40) })]);
}
