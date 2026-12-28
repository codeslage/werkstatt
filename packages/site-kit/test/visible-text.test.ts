// cspell:ignore ensp emsp thinsp numsp zwnj FEFF uuml
// Prüft, was als lesbarer Text gilt: Nur Buchstaben und Ziffern außerhalb von Markup und Zeichenreferenzen zählen.
import { describe, expect, it } from 'vitest';
import { hasHiddenContent, hasReadableText } from '../src/visible-text.js';

describe('hasHiddenContent', () => {
  it.each([
    '<p hidden>Text</p>',
    '<p HIDDEN>Text</p>',
    '<p hidden="until-found">Text</p>',
    '<p class="a" hidden>Text</p>',
    '<p title="x>y" hidden>Text</p>',
    '<p hidden/>',
    '<p\nhidden\n>Text</p>',
    '<p class=a hidden=hidden>Text</p>',
    '<template>Text</template>',
    '<TEMPLATE id="a">Text</TEMPLATE>',
    '<p>Sichtbar</p><div hidden>Versteckt</div>',
  ])('erkennt versteckte Inhalte in %j', (html) => {
    expect(hasHiddenContent(html)).toBe(true);
  });

  it.each([
    '',
    '<p>Das Wort hidden im Text</p>',
    '<p>&lt;template&gt; als Text</p>',
    '<p aria-hidden="true">Text</p>',
    '<p class="hidden">Text</p>',
    '<p class=hidden>Text</p>',
    '<p data-x = hidden>Text</p>',
    '<p title="hidden">Text</p>',
    '<p title="a hidden b">Text</p>',
    '<p data-hidden>Text</p>',
    '<p hidden-not>Text</p>',
    '<templates>Text</templates>',
    '<!-- <template>Text</template> --><p>Text</p>',
    '<script>const t = "<p hidden>";</script><p>Text</p>',
  ])('lässt %j gelten', (html) => {
    expect(hasHiddenContent(html)).toBe(false);
  });
});

// Unsichtbare Zeichen als Code, damit sie im Quelltext nicht verloren gehen.
const INVISIBLE = String.fromCodePoint(0xa0, 0x200b, 0xad, 0xfeff, 0x2060);

const UNREADABLE = [
  '',
  ' \t\n',
  '<p>&#160;</p>',
  '<p>&#160</p>',
  '<p>&#xA0;</p>',
  '<p>&#xa0</p>',
  '<p>&nbsp;</p>',
  '<p>&nbsp</p>',
  '<p>&numsp;</p>',
  '<p>&ensp;&emsp;&thinsp;</p>',
  '<p>&ZeroWidthSpace;</p>',
  '<p>&#8203;&#173;&zwj;</p>',
  '<p>&#65;</p>',
  '<p>&uuml;</p>',
  '<p>&amp;</p>',
  '<p>&#;</p>',
  '<p>&;</p>',
  '<p>&#x;</p>',
  '<p>&#10;&#9;&NewLine;&Tab;</p>',
  `<p>${INVISIBLE}</p>`,
  '<p>... - !</p>',
  '<!-- Kommentar --><p></p>',
  '<!-- Kommentar mit Text --><p>&nbsp;</p>',
  '<script>alert(1)</script>',
  '<style>p { color: red }</style>',
  '<SCRIPT type="module">x()</SCRIPT> <Style>a{}</Style>',
  '<span title="a > b"></span>',
  '<img alt="Text">',
  '<p title="<!--">&nbsp;</p>',
];

const READABLE = [
  '<p>Hallo</p>',
  '<p>&#8203;x</p>',
  '<p>&nbsp;A&nbsp;</p>',
  '<p>&lt;b2&gt;</p>',
  '<p>Ä</p>',
  '<p>7</p>',
  '<p>&amp;x</p>',
  '<p>A&B</p>',
  '<p>Ha<b>l</b>lo</p>',
  '<img alt="x">Text',
  '<span title="a > b"></span>Text',
  '<p>a < b</p>',
  '<script>x()</script><p>Text</p>',
];

describe('hasReadableText', () => {
  it.each(UNREADABLE)('zählt %j nicht als Text', (html) => {
    expect(hasReadableText(html)).toBe(false);
  });

  it.each(READABLE)('zählt %j als Text', (html) => {
    expect(hasReadableText(html)).toBe(true);
  });
});

describe('Sonderzeichen in Tag-Werten', () => {
  it.each(['<span title="a > b"></span>', '<script>if (a > b) {}</script>', '<p title="<!--">&nbsp;</p>'])(
    'zählt %j nicht als Text',
    (html) => {
      expect(hasReadableText(html)).toBe(false);
    },
  );

  it('erkennt hidden trotz `<!--` in einem Wert', () => {
    expect(hasHiddenContent('<p title="<!--" hidden>Versteckt</p><p title="-->">Sichtbar</p>')).toBe(true);
  });
});
