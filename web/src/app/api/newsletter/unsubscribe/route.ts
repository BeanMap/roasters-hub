import { db } from "@/lib/db";
import { isValidUnsubscribe } from "@/lib/unsubscribe";

const page = (body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Bean Map</title>
<body style="font-family:system-ui,sans-serif;background:#f5efe6;color:#1f1611;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><main style="padding:2rem;max-width:26rem">${body}<p><a href="/" style="color:#b3441b">Bean Map</a></p></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer" } },
  );

const INVALID = "<h1>Link nieprawidłowy</h1><p>This unsubscribe link is not valid.</p>";

function readParams(request: Request) {
  const { searchParams } = new URL(request.url);
  return { email: searchParams.get("email"), token: searchParams.get("token") };
}

/** Confirmation page. GET changes nothing: mail scanners open every link in a message. */
export async function GET(request: Request) {
  const { email, token } = readParams(request);
  if (!isValidUnsubscribe(email, token)) return page(INVALID, 400);
  return page(
    `<h1>Wypisać z newslettera?</h1><p>Unsubscribe from the Bean Map newsletter?</p>
<form method="post"><button style="background:#b3441b;color:#fff;border:0;border-radius:99px;padding:.8rem 1.6rem;font:inherit;font-weight:600;cursor:pointer">Wypisz / Unsubscribe</button></form>`,
  );
}

/** Used by the button above and by one-click unsubscribe in mail clients. */
export async function POST(request: Request) {
  const { email, token } = readParams(request);
  if (!isValidUnsubscribe(email, token)) return page(INVALID, 400);
  await db.newsletterSubscriber.deleteMany({ where: { email } });
  return page("<h1>Gotowe</h1><p>Nie wyślemy już newslettera. / You are unsubscribed.</p>");
}
