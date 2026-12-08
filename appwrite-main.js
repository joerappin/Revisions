// ReviZ — entrée de la Function Appwrite « reviz » (sert les pages ET l'API sur le domaine de la fonction).
// Les données (db.json, config.json, sessions.json, photos…) vivent dans le bucket privé « reviz-donnees » :
//  - au démarrage, tout est téléchargé dans /tmp/reviz-data (dossier de travail de server.js) ;
//  - avant chaque requête /api (et photos), ce qu'un autre serveur a changé est retéléchargé puis rechargé en mémoire ;
//  - après la requête, chaque fichier modifié est renvoyé dans le bucket (nom = chemin relatif).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import { Client, Storage, Query } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

const BUCKET = process.env.REVIZ_BUCKET || "reviz-donnees"; // REVIZ_BUCKET : autre bucket (tests)
const DATA = process.env.REVIZ_DATA || path.join(os.tmpdir(), "reviz-data");
process.env.REVIZ_DATA = DATA;
const DELAI_MAX = 55e3; // la Function est coupée à 60 s

const ENDPOINT = process.env.APPWRITE_ENDPOINT || process.env.APPWRITE_FUNCTION_API_ENDPOINT || "https://tor.cloud.appwrite.io/v1";
const PROJET = process.env.APPWRITE_PROJECT || process.env.APPWRITE_FUNCTION_PROJECT_ID;
const client = new Client().setEndpoint(ENDPOINT).setProject(PROJET).setKey(process.env.APPWRITE_API_KEY || "");
const stockage = new Storage(client);
// Téléchargement brut (le SDK transforme les .json en objets : on veut les octets exacts).
export async function telecharger(bucket, id) {
  const r = await fetch(`${ENDPOINT}/storage/buckets/${bucket}/files/${id}/download`, { headers: { "X-Appwrite-Project": PROJET, "X-Appwrite-Key": process.env.APPWRITE_API_KEY || "" } });
  if (!r.ok) throw Object.assign(new Error(`Téléchargement ${id} : ${r.status}`), { code: r.status });
  return Buffer.from(await r.arrayBuffer());
}

const idFichier = (rel) => "f" + crypto.createHash("sha1").update(rel).digest("hex").slice(0, 31);
const ignore = (rel) => /\.(log|txt|tmp)$|(^|\/)\.DS_Store$/.test(rel);
const distant = new Map(); // chemin → $updatedAt du fichier dans le bucket
const local = new Map(); // chemin → "taille:date" après le dernier échange avec le bucket

function scanner(dir = DATA, base = "", etat = new Map()) {
  if (!fs.existsSync(dir)) return etat;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) scanner(path.join(dir, e.name), rel, etat);
    else if (e.isFile() && !ignore(rel)) {
      const st = fs.statSync(path.join(dir, e.name));
      etat.set(rel, `${st.size}:${st.mtimeMs}`);
    }
  }
  return etat;
}
const sig = (rel) => { const st = fs.statSync(path.join(DATA, rel)); return `${st.size}:${st.mtimeMs}`; };

async function listerBucket() {
  const tous = [];
  let apres = null;
  for (;;) {
    const q = [Query.limit(100), Query.orderAsc("$id")];
    if (apres) q.push(Query.cursorAfter(apres));
    const r = await stockage.listFiles(BUCKET, q);
    tous.push(...r.files);
    if (r.files.length < 100) return tous;
    apres = r.files.at(-1).$id;
  }
}

// Bucket → disque. Renvoie true si quelque chose a changé.
async function descendre() {
  const fichiers = await listerBucket();
  const vus = new Set();
  let change = false;
  for (const f of fichiers) {
    const rel = f.name;
    if (!rel || rel.includes("..") || path.isAbsolute(rel) || ignore(rel)) continue;
    vus.add(rel);
    if (distant.get(rel) === f.$updatedAt && fs.existsSync(path.join(DATA, rel))) continue;
    const abs = path.join(DATA, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, await telecharger(BUCKET, f.$id));
    distant.set(rel, f.$updatedAt);
    local.set(rel, sig(rel));
    change = true;
  }
  // Supprimé du bucket par un autre serveur → retiré ici aussi.
  for (const rel of [...distant.keys()]) {
    if (vus.has(rel)) continue;
    fs.rmSync(path.join(DATA, rel), { force: true });
    distant.delete(rel); local.delete(rel);
    change = true;
  }
  return change;
}

// Disque → bucket : seulement ce qui a changé depuis le dernier échange.
async function monter() {
  if (process.env.REVIZ_LECTURE_SEULE) return; // tests : ne rien envoyer dans le bucket
  const actuel = scanner();
  for (const [rel, s] of actuel) {
    if (local.get(rel) === s) continue;
    const id = idFichier(rel);
    await stockage.deleteFile(BUCKET, id).catch(() => {});
    const f = await stockage.createFile(BUCKET, id, InputFile.fromBuffer(fs.readFileSync(path.join(DATA, rel)), rel));
    distant.set(rel, f.$updatedAt);
    local.set(rel, s);
  }
  for (const rel of [...local.keys()]) {
    if (actuel.has(rel)) continue;
    await stockage.deleteFile(BUCKET, idFichier(rel)).catch(() => {});
    distant.delete(rel); local.delete(rel);
  }
}

// Une requête à la fois touche aux fichiers (sinon deux requêtes pourraient s'écraser).
let file = Promise.resolve();
const enFile = (fn) => { const r = file.then(fn, fn); file = r.catch(() => {}); return r; };

// Premier appel : données d'abord, serveur ensuite (il lit db.json au chargement).
fs.mkdirSync(DATA, { recursive: true });
let pret = null;
const demarrer = () => (pret ||= (async () => {
  await descendre();
  return import("./server.js");
})().catch((e) => { pret = null; throw e; }));

// Faux req/res Node pour réutiliser tel quel le routeur de server.js.
function fauxReq(ctx) {
  const corps = ctx.req.bodyBinary?.length ? Buffer.from(ctx.req.bodyBinary) : Buffer.from(ctx.req.bodyText || "", "utf8");
  const req = Readable.from(corps.length ? [corps] : []);
  const entetes = { ...ctx.req.headers };
  delete entetes["accept-encoding"]; // Appwrite compresse lui-même : pas de gzip maison
  entetes["x-forwarded-proto"] = ctx.req.scheme || entetes["x-forwarded-proto"] || "https";
  req.headers = entetes;
  req.method = ctx.req.method;
  req.url = ctx.req.path + (ctx.req.queryString ? "?" + ctx.req.queryString : "");
  req.socket = { remoteAddress: "127.0.0.1" }; // l'adresse réelle est dans x-forwarded-for
  return req;
}
function fauxRes(req) {
  let fini;
  const termine = new Promise((r) => (fini = r));
  const morceaux = [];
  const res = {
    req, statusCode: 200, entetes: {}, headersSent: false, writableEnded: false, termine,
    setHeader(k, v) { this.entetes[k.toLowerCase()] = v; return this; },
    getHeader(k) { return this.entetes[k.toLowerCase()]; },
    removeHeader(k) { delete this.entetes[k.toLowerCase()]; },
    writeHead(statut, h = {}) { this.statusCode = statut; for (const [k, v] of Object.entries(h)) this.setHeader(k, v); this.headersSent = true; return this; },
    write(c) { if (c != null) morceaux.push(Buffer.from(c)); this.headersSent = true; return true; },
    end(c) { if (this.writableEnded) return; if (c != null) morceaux.push(Buffer.from(c)); this.headersSent = true; this.writableEnded = true; fini(Buffer.concat(morceaux)); },
    on() { return this; }, once() { return this; },
  };
  return res;
}

export default async (ctx) => {
  // Clé temporaire fournie par Appwrite à chaque exécution (portées de la Function) : aucune clé à garder ni à renouveler.
  const cle = ctx.req.headers["x-appwrite-key"];
  if (cle) { client.setKey(cle); process.env.APPWRITE_API_KEY = cle; (await import("./sync-appwrite.js")).changerCle(cle); }
  let serveur;
  try { serveur = await demarrer(); }
  catch (e) { ctx.error(e.stack || e.message); return ctx.res.json({ erreur: "Démarrage impossible : " + e.message }, 503); }
  const chemin = ctx.req.path || "/";
  const donnees = /^\/(api|photos|avatars)\//.test(chemin);
  const req = fauxReq(ctx), res = fauxRes(req);
  const traiter = async () => {
    if (donnees && (await descendre())) serveur.rechargerDonnees();
    serveur.traiter(req, res);
    let minuterie;
    const corps = await Promise.race([res.termine, new Promise((r) => (minuterie = setTimeout(() => r(null), DELAI_MAX)))]);
    clearTimeout(minuterie);
    if (donnees) await monter().catch((e) => ctx.error("Sauvegarde des données impossible : " + e.message));
    return corps;
  };
  try {
    const corps = await (donnees ? enFile(traiter) : traiter());
    if (corps == null) return ctx.res.json({ erreur: "Le serveur a mis trop de temps à répondre, réessaie." }, 504);
    const entetes = {};
    for (const [k, v] of Object.entries(res.entetes)) entetes[k] = Array.isArray(v) ? v.join(", ") : String(v);
    return ctx.res.binary(corps, res.statusCode, entetes);
  } catch (e) {
    ctx.error(e.stack || e.message);
    return ctx.res.json({ erreur: e.message || "Erreur serveur" }, 500);
  }
};
