// Descifra data.enc.json para editar los viajes. Uso:
//   TRIP_PASS='frase' node decrypt.mjs ../data.enc.json trips.json
// Después: editar trips.json y volver a cifrar con encrypt.mjs. No subir trips.json.
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as wc } from "node:crypto";

const [, , inFile, outFile] = process.argv;
const pass = process.env.TRIP_PASS;
if (!pass) throw new Error("TRIP_PASS missing");
const enc = JSON.parse(readFileSync(inFile, "utf8"));
const b = (s) => Uint8Array.from(Buffer.from(s, "base64"));
const base = await wc.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFC").trim().toLowerCase().replace(/\s+/g, "-")), "PBKDF2", false, ["deriveKey"]);
const key = await wc.subtle.deriveKey({ name: "PBKDF2", salt: b(enc.salt), iterations: enc.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
const pt = await wc.subtle.decrypt({ name: "AES-GCM", iv: b(enc.iv) }, key, b(enc.ct));
writeFileSync(outFile, Buffer.from(pt));
console.log("decrypted ->", outFile);
