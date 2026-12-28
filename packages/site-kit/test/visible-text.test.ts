// cspell:ignore ensp emsp thinsp zwnj FEFF uuml
// Prüft, was als sichtbarer Text gilt: Leerraum, unsichtbare Zeichen und nicht angezeigte Teile zählen nicht.
import { describe, expect, it } from 'vitest';
import { visibleText } from '../src/visible-text.js';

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
  ])('zählt %j als Text', (html) => {
    expect(visibleText(html).trim()).not.toBe('');
  });
});
