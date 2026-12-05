// Erzeugt das RSA-Schlüsselpaar für LTI_PRIVATE_KEY und ein SESSION_SECRET.
// Aufruf: npm run lti:keys   → Ausgabe in die .env kopieren (nie committen).
import { generateKeyPairSync, randomBytes } from "node:crypto";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString().trim();
console.log(`LTI_PRIVATE_KEY="${pem.replace(/\n/g, "\\n")}"`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
