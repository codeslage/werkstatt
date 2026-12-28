// cspell:ignore ensp emsp thinsp zwnj FEFF uuml
// Prüft, was als sichtbarer Text gilt: Leerraum, unsichtbare Zeichen und nicht angezeigte Teile zählen nicht.
import { describe, expect, it } from 'vitest';
import { hasHiddenContent, visibleText } from '../src/visible-text.js';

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

describe('visibleText', () => {
  it.each([
    '',
    '   ',
    '<p>&#160;</p>',
    '<p>&#xA0;</p>',
    '<p>&#xa0;</p>',
    '<p>&nbsp;</p>',
    '<p>&NBSP;</p>',
    '<p>&ensp;&emsp;&thinsp;</p>',
    '<p>&#8203;</p>',
    '<p>&ZeroWidthSpace;</p>',
    '<p>&shy;</p>',
    '<p>&#173;&zwj;&zwnj;&lrm;&rlm;</p>',
    '<p>&#x2060;&#xFEFF;</p>',
    '<p> </p>',
    '<p>​­﻿⁠</p>',
    '<p>&#10;&#9;&NewLine;&Tab;</p>',
    '<!-- Kommentar --><p></p>',
    '<script>alert(1)</script>',
    '<style>p { color: red }</style>',
    '<SCRIPT type="module">x()</SCRIPT> <Style>a{}</Style>',
  ])('zählt %j nicht als Text', (html) => {
    expect(visibleText(html).trim()).toBe('');
  });

  it.each([
    '<p>Hallo</p>',
    '<p>&uuml;</p>',
    '<p>&amp;</p>',
    '<p>&lt;</p>',
    '<p>&#65;</p>',
    '<p>&#x41;</p>',
    '<p>&#1114112;</p>',
    '<p>&#0;</p>',
    '<p>&#xD800;</p>',
    '<p>&#8203;x</p>',
    '<p>&nbsp;A&nbsp;</p>',
    '<p>&lt;script&gt;</p>',
    '<img alt="x">Text',
    '<span title="a > b"></span>Text',
    'a < b',
  ])('zählt %j als Text', (html) => {
    expect(visibleText(html).trim()).not.toBe('');
  });
});

describe('Sonderzeichen in Tag-Werten', () => {
  it.each(['<span title="a > b"></span>', '<script>if (a > b) {}</script>', '<p title="<!--">&nbsp;</p>'])(
    'zählt %j nicht als Text',
    (html) => {
      expect(visibleText(html).trim()).toBe('');
    },
  );

  it('erkennt hidden trotz `<!--` in einem Wert', () => {
    expect(hasHiddenContent('<p title="<!--" hidden>Versteckt</p><p title="-->">Sichtbar</p>')).toBe(true);
  });
});
