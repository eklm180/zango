import { fermer, json, memeSite } from './_session.js';
export async function onRequestPost({ request }) {
  if (!memeSite(request)) return json(403, { error: 'origine' });
  return json(200, { ok: true }, { 'Set-Cookie': fermer() });
}
