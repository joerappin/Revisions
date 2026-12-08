// Lien avec l'Espace famille ESC (dépôt privé joerappin/ESC, synchronisé avec le Portail Parents).
// ReviZ lit les devoirs et évaluations à venir de l'élève pour lui proposer la bonne révision.
// Accès : variable ESC_GITHUB_TOKEN (jeton GitHub en lecture sur le dépôt ESC) ; sur le Mac, à défaut,
// le jeton de la commande `gh` déjà connectée. Sans accès : aucune notification, rien ne casse.
import { execFileSync } from "node:child_process";

const DEPOT = process.env.ESC_DEPOT || "joerappin/ESC";
const DUREE_CACHE = 15 * 60 * 1000;
const HORIZON_JOURS = 30;
let cache = null; // { quand, donnees }
let enCours = null;

function jeton() {
  if (process.env.ESC_GITHUB_TOKEN) return process.env.ESC_GITHUB_TOKEN.trim();
  try { return execFileSync("gh", ["auth", "token"], { encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
}

async function chargerEsc() {
  const t = jeton();
  if (!t) return null;
  const r = await fetch(`https://api.github.com/repos/${DEPOT}/contents/data.js`, {
    headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.github.raw", "User-Agent": "ReviZ" },
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`ESC : GitHub a répondu ${r.status}`);
  const js = await r.text();
  const debut = js.indexOf("{");
  return JSON.parse(js.slice(debut, js.lastIndexOf("}") + 1));
}

async function donneesEsc() {
  if (cache && Date.now() - cache.quand < DUREE_CACHE) return cache.donnees;
  enCours ||= chargerEsc()
    .then((d) => { cache = { quand: Date.now(), donnees: d }; return d; })
    .catch((e) => { console.error("  " + e.message); cache = { quand: Date.now() - DUREE_CACHE + 60000, donnees: cache?.donnees || null }; return cache.donnees; })
    .finally(() => { enCours = null; });
  return enCours;
}

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const jourQuebec = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: "America/Toronto" }); // AAAA-MM-JJ

// L'élève d'ESC est-il ce profil ReviZ ? (même prénom : nom affiché ou identifiant « mia.rappin »)
function memeEleve(profil, eleve) {
  const prenom = norm(eleve?.first || String(eleve?.name || "").split(" ")[0]);
  if (!prenom) return false;
  return norm(profil.nom).split(/\s+/)[0] === prenom || norm(profil.identifiant).split(/[.\-_ ]/)[0] === prenom;
}

// Devoirs et évaluations des 30 prochains jours, pour ce profil (liste vide sinon).
export async function devoirsEsc(profil) {
  const d = await donneesEsc();
  if (!d || !memeEleve(profil, d.student)) return { devoirs: [], synchro: d?.syncedAt || null };
  const auj = jourQuebec();
  const limite = jourQuebec(new Date(Date.now() + HORIZON_JOURS * 86400000));
  const devoirs = (d.homework || [])
    .filter((h) => h.date >= auj && h.date <= limite && (h.eval || h.home))
    .map((h) => ({
      id: h.id, date: h.date, periode: h.p ?? null, code: h.s,
      matiere: d.subjects?.[h.s]?.full || d.subjects?.[h.s]?.name || "", couleur: d.subjects?.[h.s]?.color || null,
      titre: h.t, note: h.note || "", evaluation: !!h.eval, maison: !!h.home,
    }));
  return { devoirs, synchro: d.syncedAt || null };
}
