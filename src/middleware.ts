import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const AUTH_PAGES = ['/login', '/registrieren'];
const PUBLIC_PATHS = [...AUTH_PAGES, '/auth/', '/passwort-vergessen', '/api/wach'];

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isPublic = PUBLIC_PATHS.some((p) => request.nextUrl.pathname.startsWith(p));

  // Ohne Supabase-Verbindung landet alles auf der Login-Seite, die erklärt, was fehlt.
  if (!url || !key) {
    return isPublic ? NextResponse.next() : NextResponse.redirect(new URL('/login', request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  if (request.nextUrl.pathname.startsWith('/api/wach')) return NextResponse.next();

  // getClaims() prüft das Token lokal und erneuert die Sitzung bei Bedarf – schneller als getUser().
  // Antwortet Supabase nicht (z. B. Projekt pausiert), nach 8 Sekunden abbrechen und erklären,
  // statt die App endlos laden zu lassen.
  const result = await Promise.race([
    supabase.auth.getClaims(),
    new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), 8000)),
  ]);
  if (result === 'timeout') return offline();
  const { data } = result;
  const user = data?.claims?.sub ? { id: data.claims.sub } : null;

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (user && AUTH_PAGES.some((p) => request.nextUrl.pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return response;
}

function offline() {
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zeitkonto · gerade nicht erreichbar</title>
<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f5f2ec;color:#17231f;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}
.c{background:#fff;border-radius:20px;padding:24px;max-width:420px;box-shadow:0 6px 18px -12px rgba(0,0,0,.25)}h1{font-size:22px;margin:0 0 8px}p{margin:0 0 16px;line-height:1.45;color:#5b6662}
a{display:inline-block;background:#1d6b5a;color:#fff;text-decoration:none;font-weight:800;padding:12px 18px;border-radius:14px}</style></head>
<body><div class="c"><h1>Gerade nicht erreichbar</h1><p>Die Datenbank antwortet im Moment nicht. Deine Zeiten sind sicher gespeichert. Bitte in ein paar Minuten nochmal versuchen. Klappt es dann immer noch nicht, Timon Bescheid geben.</p>
<h1>Tạm thời không truy cập được</h1><p>Cơ sở dữ liệu hiện chưa phản hồi. Giờ làm của bạn vẫn được lưu an toàn. Vui lòng thử lại sau vài phút. Nếu vẫn không được, hãy báo cho Timon.</p><a href="/">Nochmal versuchen · Thử lại</a></div></body></html>`;
  return new NextResponse(html, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons/|manifest.webmanifest|.*\\.(?:png|svg|jpg|webp)$).*)'],
};
