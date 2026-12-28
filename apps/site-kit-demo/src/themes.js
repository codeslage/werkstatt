/** @satisfies {Record<'a'|'b', import('@codeslage/site-kit/schema').Theme>} */
export const themes = {
  a: {
    colors: {
      background: '#fffaf0',
      surface: '#f1e8d6',
      text: '#30251e',
      textMuted: '#625349',
      accent: '#903519',
      onAccent: '#ffffff',
      border: '#c9b9a2',
    },
    fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif' },
    spacing: { section: '6rem', gap: '1.25rem' },
    radius: '0',
  },
  b: {
    colors: {
      background: '#101e32',
      surface: '#192e48',
      text: '#eef6ff',
      textMuted: '#b5c8de',
      accent: '#75edd2',
      onAccent: '#102137',
      border: '#526987',
    },
    fonts: { heading: 'system-ui, sans-serif', body: 'Arial, sans-serif' },
    spacing: { section: '4rem', gap: '1rem' },
    radius: '2rem',
  },
};
