// ReviZ — télécommande ordinateur ↔ téléphone quand le serveur tourne dans une Function Appwrite.
// Pas de connexion permanente possible (une exécution = une requête) : le serveur écrit dans des documents
// Appwrite et la page les écoute avec Appwrite Realtime (voir FluxTempsReel dans public/app.js).
//
// Table « syncs » de la base « reviz », colonnes : contenu (texte JSON), presence (texte JSON).
//  - c<code>   : privé (serveur seulement) → contenu { profilId, hote, tel }, presence { hotes: {id: ts}, tels: {id: ts} }
//  - t<hasard> : lisible par tous (id introuvable sans le code) → contenu { etat, etatRecu }   (vers le téléphone)
//  - h<hasard> : lisible par tous (id donné au seul compte connecté) → contenu { evenements: [{ n, evenement, data }] } (vers l'ordinateur)
// Les photos du téléphone passent par le bucket privé « reviz-donnees » (fichiers relais/….txt, ignorés par la synchro des données)
// et sont récupérées par l'ordinateur via /api (la formule gratuite n'autorise qu'un bucket).
import crypto from "node:crypto";
import { Client, TablesDB, Storage, Permission, Role } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

const ENDPOINT = process.env.APPWRITE_ENDPOINT || process.env.APPWRITE_FUNCTION_API_ENDPOINT || "https://tor.cloud.appwrite.io/v1";
const PROJET = process.env.APPWRITE_PROJECT || process.env.APPWRITE_FUNCTION_PROJECT_ID;
export const BASE = "reviz", TABLE = "syncs", BUCKET_RELAIS = process.env.REVIZ_BUCKET || "reviz-donnees";
const PRESENCE_MS = 45e3; // présent si un signe de vie depuis moins de 45 s (battement toutes les 20 s)

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJET).setKey(process.env.APPWRITE_API_KEY || "");
const bdd = new TablesDB(client);
const stockage = new Storage(client);

export const changerCle = (cle) => client.setKey(cle);
export const infosTempsReel = () => ({ endpoint: ENDPOINT, projet: PROJET, base: BASE, table: TABLE });

const lire = (rowId) => bdd.getRow({ databaseId: BASE, tableId: TABLE, rowId }).catch((e) => { if (e.code === 404) return null; throw e; });
const ecrire = (rowId, data) => bdd.updateRow({ databaseId: BASE, tableId: TABLE, rowId, data });
const creer = (rowId, data, permissions) => bdd.createRow({ databaseId: BASE, tableId: TABLE, rowId, data, permissions });
const json = (t, defaut) => { try { return JSON.parse(t || ""); } catch { return defaut; } };

function compter(pres) {
  const limite = Date.now() - PRESENCE_MS, n = (o) => Object.values(o || {}).filter((ts) => ts > limite).length;
  return { telephones: n(pres?.tels), hotes: n(pres?.hotes) };
}
function etatActuel(d) {
  if (d.etat?.restantMs == null) return d.etat;
  return { ...d.etat, restantMs: Math.max(0, d.etat.restantMs - (Date.now() - (d.etatRecu || Date.now()))) };
}
async function nouveauCode(demande) {
  if (/^\d{4}$/.test(demande) && !(await lire("c" + demande))) return demande;
  for (let i = 0; i < 50; i++) {
    const c = String(crypto.randomInt(1000, 10000));
    if (!(await lire("c" + c))) return c;
  }
  throw new Error("Plus de codes disponibles");
}
// Ajoute un évènement destiné à l'ordinateur (on garde les 10 derniers).
async function versHote(prive, evenement, data) {
  const doc = await lire(prive.hote);
  const evts = json(doc?.contenu, {}).evenements || [];
  const n = (evts.at(-1)?.n || 0) + 1;
  evts.push({ n, evenement, data });
  await ecrire(prive.hote, { contenu: JSON.stringify({ evenements: evts.slice(-10) }) });
}

export async function apiSync(req, res, parts, url, sess, { send, readBody, db, peutVoir }) {
  const m = req.method;
  if (parts.length === 1 && m === "POST") {
    const b = await readBody(req);
    const p = db.profils.find((x) => x.id === b.profilId);
    if (!p || !peutVoir(sess, p.id)) return send(res, 404, { erreur: "Profil introuvable" });
    const demande = String(b.code || "");
    if (/^\d{4}$/.test(demande)) {
      const ancien = await lire("c" + demande);
      if (ancien && json(ancien.contenu, {}).profilId === p.id) return send(res, 200, { code: demande });
    }
    const code = await nouveauCode(demande);
    const hote = "h" + crypto.randomBytes(16).toString("hex"), tel = "t" + crypto.randomBytes(16).toString("hex");
    const lecture = [Permission.read(Role.any())];
    await creer(hote, { contenu: JSON.stringify({ evenements: [] }), presence: "{}" }, lecture);
    await creer(tel, { contenu: JSON.stringify({ etat: { phase: "attente" }, etatRecu: Date.now() }), presence: "{}" }, lecture);
    await creer("c" + code, { contenu: JSON.stringify({ profilId: p.id, hote, tel }), presence: "{}" }, []);
    return send(res, 201, { code });
  }

  const code = String(parts[1] || "");
  const docPrive = /^\d{4}$/.test(code) ? await lire("c" + code) : null;
  if (!docPrive) return send(res, 404, { erreur: "Code inconnu. Vérifie le code affiché sur l'ordinateur." });
  const prive = json(docPrive.contenu, {});
  const pres = json(docPrive.presence, {});
  const p = db.profils.find((x) => x.id === prive.profilId);
  const estHote = peutVoir(sess, prive.profilId);

  if (parts.length === 2 && m === "GET") {
    return send(res, 200, { code, profil: p ? { id: p.id, nom: p.nom, avatar: p.avatar, annee: p.annee } : null, hote: compter(pres).hotes > 0 });
  }
  // Ouverture du flux : la page reçoit l'id du document à écouter avec Appwrite Realtime.
  if (parts[2] === "flux" && m === "GET") {
    const role = url.searchParams.get("role") === "hote" ? "hote" : "tel";
    if (role === "hote" && !estHote) return send(res, 403, { erreur: "Réservé à l'ordinateur connecté au compte." });
    const out = { ...infosTempsReel(), doc: prive[role], presence: compter(pres) };
    if (role === "tel") out.etat = etatActuel(json((await lire(prive.tel))?.contenu, {}));
    else out.n = (json((await lire(prive.hote))?.contenu, {}).evenements || []).at(-1)?.n || 0; // évènements déjà passés : ignorés
    return send(res, 200, out);
  }
  // Signe de vie (toutes les 20 s) ou départ ; la présence est recopiée dans les deux documents publics si elle change.
  if (parts[2] === "presence" && m === "POST") {
    const b = await readBody(req, 2000);
    const role = b.role === "hote" ? "hotes" : "tels", id = String(b.id || "").slice(0, 40);
    if (role === "hotes" && !estHote) return send(res, 403, { erreur: "Réservé à l'ordinateur connecté au compte." });
    const avant = compter(pres);
    pres[role] ||= {};
    if (b.quitte) delete pres[role][id]; else if (id) pres[role][id] = Date.now();
    const limite = Date.now() - PRESENCE_MS;
    for (const r of ["hotes", "tels"]) for (const [k, ts] of Object.entries(pres[r] || {})) if (ts < limite) delete pres[r][k];
    const apres = compter(pres);
    await ecrire("c" + code, { presence: JSON.stringify(pres) });
    if (apres.telephones !== avant.telephones || apres.hotes !== avant.hotes || b.force) {
      const publique = JSON.stringify(apres);
      await Promise.all([ecrire(prive.hote, { presence: publique }), ecrire(prive.tel, { presence: publique })]);
    }
    return send(res, 200, apres);
  }
  if (parts[2] === "etat" && m === "POST") {
    if (!estHote) return send(res, 403, { erreur: "Réservé à l'ordinateur connecté au compte." });
    const etat = await readBody(req, 200000);
    await ecrire(prive.tel, { contenu: JSON.stringify({ etat, etatRecu: Date.now() }) });
    return send(res, 200, { ok: true });
  }
  // Photo prise avec le téléphone : gardée un moment dans le bucket privé, l'ordinateur la récupère par /photo/<id>.
  if (parts[2] === "photo" && m === "POST" && parts.length === 3) {
    const b = await readBody(req, 12 * 1024 * 1024);
    const image = String(b.image || "");
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(image)) return send(res, 400, { erreur: "Image invalide" });
    const id = "p" + crypto.randomBytes(16).toString("hex");
    await stockage.createFile(BUCKET_RELAIS, id, InputFile.fromPlainText(image, `relais/${id}.txt`));
    await versHote(prive, "action", { type: "photo", url: `/api/sync/${code}/photo/${id}` });
    return send(res, 200, { ok: true, hote: compter(pres).hotes > 0 });
  }
  if (parts[2] === "photo" && parts[3] && m === "GET") {
    if (!estHote) return send(res, 403, { erreur: "Réservé à l'ordinateur connecté au compte." });
    const id = String(parts[3]).replace(/[^\w]/g, "");
    let image;
    try { image = (await (await import("./appwrite-main.js")).telecharger(BUCKET_RELAIS, id)).toString("utf8"); }
    catch { return send(res, 404, { erreur: "Photo introuvable" }); }
    stockage.deleteFile(BUCKET_RELAIS, id).catch(() => {}); // relais seulement : la photo est ensuite gardée par la leçon
    return send(res, 200, { image });
  }
  if (parts[2] === "action" && m === "POST") {
    const action = await readBody(req, 20000);
    await versHote(prive, "action", action);
    return send(res, 200, { ok: true, hote: compter(pres).hotes > 0 });
  }
  send(res, 404, { erreur: "Route inconnue" });
}
