/**
 * Font map shared between Remotion templates and the Next.js editor.
 * Remotion's webpack bundler cannot resolve @/ aliases, so template files
 * import from this local file using a relative path instead.
 */
export const FONT_MAP: Record<string, string> = {
    helvetica: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    inter: "'Inter', sans-serif",
    oswald: "'Oswald', sans-serif",
    roboto: "'Roboto', sans-serif",
    playfair: "'Playfair Display', serif",
    merriweather: "'Merriweather', serif",
    bebas: "'Bebas Neue', sans-serif",
    rajdhani: "'Rajdhani', sans-serif",
    spacemono: "'Space Mono', monospace",
    courier: "'Courier New', Courier, monospace",
};
