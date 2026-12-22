// « Recevoir mon lien » : envoie un lien de connexion valable 15 minutes, avec Resend.
import { json, memeSite, pret, signer } from '../_session.js';
export async function onRequestPost({ request, env }) {
  if (!pret(env) || !env.RESEND_API_KEY || !env.EMAIL_FROM) return json(503, { error: 'indispo' });
  if (!memeSite(request)) return json(403, { error: 'origine' });
  let d; try { d = await request.json(); } catch { return json(400, { error: 'format' }); }
  const email = typeof d?.email === 'string' ? d.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[a-z]{2,}$/.test(email)) return json(400, { error: 'email' });
  const lien = new URL('/api/connexion/lien?t=' + await signer(env, 'lien', { email }, 900), request.url).href;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_FROM, to: [email], subject: 'Ton lien de connexion Vibe Studio',
        text: `Voici ton lien de connexion à l'espace client Vibe Studio :\n${lien}\n\nIl marche pendant 15 minutes. Si tu n'as rien demandé, ignore ce message.`,
        html: `<div style="font:16px/1.6 Arial,sans-serif;color:#0a0a12;max-width:480px"><p style="font-size:22px;font-weight:700">Connexion à Vibe Studio</p><p><a href="${lien}" style="display:inline-block;padding:14px 24px;border-radius:8px;background:#3b2ff2;color:#fff;font-weight:700;text-decoration:none">Ouvrir mon espace client</a></p><p style="color:#55556a">Ce lien marche pendant 15 minutes. Si tu n'as rien demandé, ignore ce message.</p></div>`,
      }),
    });
    if (!r.ok) throw 0;
  } catch { return json(502, { error: 'envoi' }); }
  return json(200, { ok: true });
}
