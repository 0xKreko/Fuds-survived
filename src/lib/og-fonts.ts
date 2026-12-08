import fs from 'node:fs';
import path from 'node:path';

export interface OgFontAsset {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: 'normal';
}

let cachedFonts: OgFontAsset[] | null = null;

function loadFontFile(relPath: string): ArrayBuffer {
  const fullPath = path.join(/*turbopackIgnore: true*/ process.cwd(), relPath);
  const buf = fs.readFileSync(fullPath);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

export function getOgFonts(): OgFontAsset[] {
  if (cachedFonts) return cachedFonts;

  const fonts: OgFontAsset[] = [];
  const candidates: Array<{ name: string; relPath: string; weight: 400 | 700 }> = [
    {
      name: 'Anton',
      relPath: 'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff',
      weight: 400,
    },
    {
      name: 'JetBrains Mono',
      relPath: 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',
      weight: 400,
    },
    {
      name: 'JetBrains Mono',
      relPath: 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff',
      weight: 700,
    },
    {
      name: 'Space Grotesk',
      relPath: 'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-400-normal.woff',
      weight: 400,
    },
    {
      name: 'Space Grotesk',
      relPath: 'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff',
      weight: 700,
    },
  ];

  for (const c of candidates) {
    try {
      fonts.push({
        name: c.name,
        data: loadFontFile(c.relPath),
        weight: c.weight,
        style: 'normal',
      });
    } catch {
      // Skip if font file not found
    }
  }

  cachedFonts = fonts;
  return fonts;
}

export async function resolveAvatarDataUri(avatarUrl: string | null): Promise<string | null> {
  if (!avatarUrl) return null;
  try {
    if (avatarUrl.startsWith('/')) {
      const localPath = path.join(process.cwd(), 'public', avatarUrl.replace(/^\/+/, ''));
      if (!fs.existsSync(localPath)) return null;
      const buf = fs.readFileSync(localPath);
      const ext = path.extname(localPath).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${buf.toString('base64')}`;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(avatarUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const mime = res.headers.get('content-type') || 'image/jpeg';
    return `data:${mime};base64,${Buffer.from(arr).toString('base64')}`;
  } catch {
    return null;
  }
}
