// Cifra trips.json con AES-GCM (clave de PBKDF2-SHA256). Uso:
//   TRIP_PASS='frase' node encrypt.mjs trips.json ../app/data.enc.json
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as wc } from "node:crypto";

const [, , inFile, outFile] = process.argv;
const pass = process.env.TRIP_PASS;
if (!pass) throw new Error("TRIP_PASS missing");
const ITER = 600000;
const salt = wc.getRandomValues(new Uint8Array(16));
const iv = wc.getRandomValues(new Uint8Array(12));
const base = await wc.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFC").trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]);
const key = await wc.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const plain = readFileSync(inFile);
const ct = new Uint8Array(await wc.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
const b64 = (u) => Buffer.from(u).toString("base64");
writeFileSync(outFile, JSON.stringify({ v: 1, kdf: "PBKDF2-SHA256", iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log("encrypted", plain.length, "->", outFile);
