/* ==========================================================================
   SOFTCLIP : ENVOI DU FORMULAIRE DE CONTACT (fonction serveur Vercel)
   --------------------------------------------------------------------------
   Le formulaire du site envoie ses champs ici (POST /api/contact, JSON).
   Cette fonction envoie l'email via l'API Resend (https://resend.com),
   sans dépendance npm : un simple fetch.

   Variables d'environnement à définir dans Vercel
   (Project → Settings → Environment Variables), puis redéployer :
     RESEND_API_KEY  (obligatoire) clé API Resend, ex. re_xxxxxxxx
     CONTACT_TO      (optionnel)   destinataire, défaut antoine@softclipmusic.com
     CONTACT_FROM    (optionnel)   expéditeur, défaut "softclip <onboarding@resend.dev>"
                                   → l'adresse de test Resend n'envoie QU'À l'email
                                   du compte Resend. Une fois le domaine vérifié
                                   dans Resend : "softclip <contact@softclipmusic.com>"
   ========================================================================== */

const TYPES = ["Booking", "Management", "Label", "Publishing", "Presse", "Démo / candidature"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Méthode non autorisée." });
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const message = clean(body.message, 5000);
  const type = TYPES.includes(body.type) ? body.type : "Contact";

  // Pot de miel anti-spam : champ caché que seuls les robots remplissent.
  // On répond "ok" pour ne pas leur indiquer qu'ils ont été repérés.
  if (body.website) return res.status(200).json({ ok: true });

  if (!name || !email || !message) return res.status(400).json({ ok: false, error: "Merci de remplir tous les champs." });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: "Adresse email invalide." });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY manquante");
    return res.status(500).json({ ok: false, error: "L'envoi n'est pas encore configuré." });
  }

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "softclip <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || "antoine@softclipmusic.com"],
      reply_to: email, // "Répondre" dans la boîte mail répond directement à l'expéditeur
      subject: `[${type}] ${name} (via softclip)`,
      text: `Type : ${type}\nNom : ${name}\nEmail : ${email}\n\n${message}\n`,
    }),
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));

  if (!r.ok) {
    console.error("Resend a refusé l'envoi", r.status, await r.text());
    return res.status(502).json({ ok: false, error: "L'envoi a échoué. Réessayez dans un instant." });
  }
  return res.status(200).json({ ok: true });
};

function clean(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
