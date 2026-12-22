// Dit au site qui est connecté.
import { json, session } from './_session.js';
export async function onRequestGet({ request, env }) {
  const s = await session(env, request);
  return json(200, s ? { nom: s.nom } : {});
}
