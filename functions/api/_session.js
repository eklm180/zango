// Outils communs à la connexion. Ce fichier n'est pas une page.
const enc = new TextEncoder();
const COOKIE = '__Host-vibe';
const b64 = octets => btoa(String.fromCharCode(...octets)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cle = secret => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export const pret = env => typeof env.SESSION_SECRET === 'string' && env.SESSION_SECRET.length >= 32;
export const hasard = () => b64(crypto.getRandomValues(new Uint8Array(24)));

// Jeton signé : son contenu est lisible, mais personne ne peut le modifier sans SESSION_SECRET.
export async function signer(env, type, data, secondes) {
  const corps = b64(enc.encode(JSON.stringify({ ...data, type, exp: Date.now() + secondes * 1000 })));
  return corps + '.' + b64(new Uint8Array(await crypto.subtle.sign('HMAC', await cle(env.SESSION_SECRET), enc.encode(corps))));
}
export async function verifier(env, type, jeton) {
  try {
    const [corps, sig] = String(jeton).split('.');
    if (!await crypto.subtle.verify('HMAC', await cle(env.SESSION_SECRET), deb64(sig), enc.encode(corps))) return null;
    const d = JSON.parse(new TextDecoder().decode(deb64(corps)));
    return d.type === type && d.exp > Date.now() ? d : null;
  } catch { return null; }
}
export function lireCookie(request, nom) {
  for (const c of (request.headers.get('Cookie') || '').split(';')) {
    const i = c.indexOf('=');
    if (i > 0 && c.slice(0, i).trim() === nom) return c.slice(i + 1).trim();
  }
  return '';
}
export const cookie = (nom, valeur, secondes) => `${nom}=${valeur}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${secondes}`;
export const ouvrir = async (env, user) => cookie(COOKIE, await signer(env, 'session', user, 7 * 86400), 7 * 86400);
export const fermer = () => cookie(COOKIE, '', 0);
export const session = (env, request) => (pret(env) ? verifier(env, 'session', lireCookie(request, COOKIE)) : null);
export const memeSite = request => { const o = request.headers.get('Origin'); return !o || o === new URL(request.url).origin; };
export function aller(request, ancre, cookies = []) {
  const h = new Headers({ Location: new URL('/#' + ancre, request.url).href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  cookies.forEach(c => h.append('Set-Cookie', c));
  return new Response(null, { status: 302, headers: h });
}
export const json = (status, data, h = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
