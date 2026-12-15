# Ablage der Posts

Hier liegt nach der Veröffentlichung, wie jeder Post entstanden ist (Vorhaben 09, AK-17): ein Ordner je Post, benannt nach seiner ID (`JJJJ-MM-TT-slug`).

| Datei            | Inhalt                                                              |
| ---------------- | ------------------------------------------------------------------- |
| `post.md`        | Endfassung mit Kopfdaten (Quellen, Rechnungen, Interview-Aussagen)  |
| `entwurf.md`     | unveränderter KI-Entwurf                                            |
| `konferenz.md`   | Protokoll der Redaktionskonferenz, bereinigt um Interview-Antworten |
| `unterschied.md` | Wort-Unterschied und Abweichungsmaß zwischen Entwurf und Endfassung |

Andere Dateien sind nicht erlaubt; der Styleguide und die Interview-Antworten bleiben intern. Die CI prüft die Ablage mit `node tools/content/src/cli.ts check --ablage docs/content/posts --require-blocklist`. Abgelegt wird nur per PR, den der Inhaber mergt.
