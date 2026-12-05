import { getToolKeys } from "@/lib/lti/keys";

/** LTI 1.3: öffentlicher Schlüssel von Saarcode („Public keyset URL“ in Moodle). */
export async function GET() {
  try {
    const { publicJwk } = await getToolKeys();
    return Response.json({ keys: [publicJwk] }, { headers: { "cache-control": "public, max-age=300" } });
  } catch {
    return Response.json({ keys: [] }, { status: 500 });
  }
}
