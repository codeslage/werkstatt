import { themeCss } from 'virtual:site-kit/config';

// Ein Endpunkt statt einer Build-Datei: So gibt es /theme.css im Dev-Server und im Build aus derselben Quelle.
export const prerender = true;

export function GET() {
  return new Response(themeCss, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
}
