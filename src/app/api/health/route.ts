export const dynamic = "force-static";

export async function GET() {
  return Response.json({ ok: true, uptime: process.uptime() }, { status: 200 });
}