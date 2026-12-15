## Review: feature/content-public (Korrektur-Commits 3191958, 84ee79e, ac1dd54; Diff 1f93b3e..ac1dd54) · Vorhaben 09-content-pipeline · Tasks T-05, T-06, T-07, T-08

Ergebnis: ✅ mergebar (keine offenen 🔴, keine 🟡)

Prüfumgebung: `git archive ac1dd54` in ein eigenes leeres Verzeichnis (`/tmp/claude-0/-home-user/4be41619-7c0a-5080-888a-ac19d1138f48/scratchpad/rev-ac1dd54`) entpackt, dort `git init` ausgeführt und alle Dateien mit `git add` aufgenommen. Der Dateibaum hat 545 Einträge, genau wie `git ls-tree -r ac1dd54`. Die `node_modules` sind aus dem Arbeitsverzeichnis verlinkt, weil der Diff weder Lockfile noch `package.json` ändert. Ergebnisse: Vitest für `tools/content` und `tools/public-scan` 220/220 grün (12 Dateien, die `.gitignore`-Tests eingeschlossen), `tsc` für beide Pakete ok, ESLint 0, Prettier ok, cspell 0 Befunde (44 Dateien), spec-check Exit 0, knip Exit 0 (nur Konfigurationshinweise), dependency-cruiser ohne Verstöße. Zusätzlich gegen das echte gitleaks 8.30.1 geprüft. Mutationsproben in einer eigenen Kopie (`…/scratchpad/mut5`): Wird die Berlin-Zeit durch UTC ersetzt, die Rückzug-Abfrage entfernt oder NFC in `leak.ts` gestrichen, schlägt jeweils genau der neue Test fehl. Prüfskript: `/tmp/claude-0/-home-user/4be41619-7c0a-5080-888a-ac19d1138f48/scratchpad/probe5/p.ts`.

### Stand der Befunde aus den Vor-Reviews
| Review / # | Grad | Stand | Beleg |
|---|---|---|---|
| T-07 / 1 zurückgezogener Post als Prüfling | 🟡 | behoben | `schedule.ts:60` gibt bei `zurueckgezogen` sofort `[]` zurück. Nachgeprüft in beiden Richtungen (A zurückgezogen gegen B, B gegen A): jeweils `[]`. Den Fall deckt ein neuer Test ab. |
| T-07 / 2 Test „deutsche Zeit“ belegt nichts | 🟡 | behoben | `schedule.test.ts:36-41` arbeitet mit `now = 00:30` deutscher Zeit und einem Post ohne Zeitpunkt. Mit UTC statt Berlin-Zeit schlägt der Test jetzt fehl. |
| T-07 / 3 Meldung „geplant“ | ⚪ | behoben | Die Meldung lautet jetzt „Am … ist schon ein Post: …“. Ein Test mit einem veröffentlichten Post ist dazugekommen. |
| T-07 / 4 ungültiger Zeitpunkt | ⚪ | bewusst offen | Das Schema prüft die Zeitpunkte vorher. Nicht gezählt. |
| T-05-T-06-3 / 1 Runbook ohne neuen Abbruchgrund | 🟡 | behoben | `historien-scan.md` Abschnitt 3 nennt jetzt beide Meldungen samt Abhilfe (`cat -A`, `pnpm cwk secrets`). `cwk-sync.md` Abschnitt 7 nennt die Regel. Die Wortlaute stimmen mit `public-scan/src/cli.ts:19` überein. |
| T-05-T-06-3 / 2 Steuerzeichen in der Sperrliste | 🟡 | behoben | `blocklist.ts:19-31` lehnt jeden Begriff mit `'''`, einem Zeichen unter 0x20 (außer Tab) oder 0x7F ab. Gegen echtes gitleaks nachgeprüft: `\x01`, `\x0b`, `\x1b` und `\x7f` enden mit Exit 2, der Sperrbegriff erscheint nicht in der Ausgabe. U+0085, U+2028, U+FEFF, U+200B, Tab sowie `'` und `''` am Begriffsende zerstören die Konfiguration nicht (Exit 0, kein Leck). CRLF wird weiter durch `split(/\r?\n/)` abgefangen. Einen Test gibt es für `\x01` und `\x7f`. |
| T-05-T-06-3 / 3 unbekannte Felder im Protokoll | 🟡 | behoben | `conference.ts:18-31, 117, 120, 128`: Es gibt eine Positivliste je Ebene, wie vorgeschlagen. Ein Negativtest deckt alle vier Ebenen ab. Zu einem Rest dieser Fehlerklasse siehe Befund 1 (⚪). |
| T-05-T-06-3 / 4 NFD in `leak.ts` | 🟡 | behoben | `leak.ts:10` normalisiert auf NFC. Getestet sind beide Richtungen (Antwort in NFD, Text in NFD). |
| T-05-T-06-3 / 5 Meldung mit kleingeschriebenem Namen | ⚪ | behoben | `public.ts:29-37`: Die Meldung nennt den tatsächlichen Namen und dazu den ersten Namen („POST.md (wie Post.md)“). Die Namen sind vorher durch `SAFE_NAME` geprüft. |
| T-08 / 1 `content diff` ohne Dateikontext | 🟡 | behoben | `cli.ts:19-33`: Die Meldung nennt die Datei und kommt ohne Stacktrace, Exit 1. Beide Dateien werden gemeldet, wenn beide fehlerhaft sind. Nachgeprüft mit fehlendem Kopf, fehlender Datei und Verzeichnis statt Datei (EISDIR). Ein Test ist vorhanden. |
| T-08 / 2 0 % bei kleinen Änderungen | ⚪ | behoben | Neben dem Prozentwert gibt `content diff` jetzt die Zahl der Wortänderungen und der Wörter aus. Die Plan-Formel (`plan.md:122`) ist entsprechend ergänzt, dazu kommt ein Test mit 250 Wörtern. |

Bewusst offen und nicht gezählt: die Risiken-Zeile der Spec zur Rundenzahl (wartet auf den Inhaber), T-07 Befund 4 und der T-09-Hinweis aus T-05-2/3.

### Befunde
| # | Grad | Datei:Zeile | Befund | Fehlerfall | Artikel |
|---|---|---|---|---|---|
| 1 | ⚪ | tools/content/src/conference.ts:16, 72 | Zeilen, die wie ein Feld aussehen, aber nicht auf `FIELD` passen, gelten weiter als Freitext und werden still übergangen. Die neue Positivliste erfasst sie nicht. | Nachgeprüft: Unter `### Party-Pooper` stehen `Urteil: ok` und `Begründung: neu`, danach folgt `- Urteil: veto` (oder `**Urteil:** veto`, oder `Urteil : veto`). Ergebnis ist `entwurf`, `validateConference` gibt `[]` zurück. Wer das Protokoll liest, sieht ein Veto, die Prüfung aber nicht. Fehlt das korrekte `Urteil:`, greift „Urteil fehlt“; die Lücke tritt also nur zusammen mit einem gültigen Urteil auf. Vorschlag: Beim Festlegen der Ausgabeformate in T-22 entscheiden, ob Zeilen, die nach Entfernen von `-`, `*` oder `**` und Leerzeichen vor dem Doppelpunkt ein bekanntes Feld ergeben, als Fehler gelten. | VII |
| 2 | ⚪ | tools/content/src/cli.ts:36 | Die Mehrzahl wird nur bei „Wortänderung“ angepasst, bei „Wörtern“ nicht. | `content diff` mit „Hallo“ gegen „Welt“ gibt „Abweichung: 100 % (1 Wortänderung bei 1 Wörtern)“ aus. | – |
| 3 | ⚪ | CHANGELOG.md:13, 16 | Der CHANGELOG beschreibt das neue Verhalten nicht. | Der T-08-Eintrag nennt nur „Abweichungsmaß in ganzen Prozent“, die Ausgabe enthält aber jetzt auch die Rohwerte. Der T-05-Eintrag erwähnt nicht, dass `public-scan` Sperrlisten mit `'''` oder Steuerzeichen mit Exit 2 ablehnt. Plan und Runbooks sind dagegen angepasst. | XII |

### Checkliste
| # | Prüfpunkt | ✅/❌/– | Anmerkung |
|---|---|---|---|
| 1 | Auftrag | ✅ | Die drei Commits sind sauber nach Task getrennt (T-07 / T-05+T-06 / T-08). Jede Änderung führt auf einen Befund der Vor-Reviews zurück. Die Review-Dateien `T-07.md`, `T-05-T-06-3.md` und `T-08.md` sind abgelegt. Darüber hinaus enthält der Diff nichts. |
| 2 | Korrektheit | ✅ | Alle Korrekturen habe ich mit eigenen Aufrufen gegengeprüft, auch gegen echtes gitleaks. Weitere TOML-Brecher habe ich ausgeschlossen (C1-Steuerzeichen, Zeilentrenner, BOM, Hochkommas am Begriffsende). Ein Rest bleibt, siehe Befund 1 (⚪). |
| 3 | Tests | ✅ | Zu jedem behobenen Befund gibt es einen neuen Test, und jeder davon schlägt bei der passenden Mutation fehl. Abgeschwächt ist nichts. Die geänderten Erwartungen in `schedule.test.ts` und `public.test.ts` folgen dem neuen Meldungstext und prüfen genauer. Der alte „deutsche Zeit“-Test wurde durch einen ersetzt, der seinen Titel tatsächlich belegt. |
| 4 | Eingaben | ✅ | Protokolle haben jetzt eine Positivliste der Felder je Ebene, die Sperrliste eine Prüfung auf Steuerzeichen und `'''`. Zum Freitext-Rest siehe Befund 1. |
| 5 | Sicherheit | ✅ | Der Weg, über den ein Steuerzeichen die Sperrliste im öffentlichen CI-Log offenlegte, ist geschlossen. Die Abbruchmeldung nennt keinen Begriff. Keine Secrets im Diff. |
| 6 | Datenschutz | ✅ | Die Leck-Prüfung für Interview-Antworten erkennt jetzt auch Text in NFD-Form. |
| 7 | Mensch im Loop | – | In diesem Diff geht keine KI-Ausgabe nach außen. |
| 8 | Zerstörerisches | – | Nichts betroffen. |
| 9 | Code-Qualität | ✅ | Die Änderungen sind kurz, die Kommentare erklären das Warum. `deviation` nutzt `editDistance` mit, dadurch entsteht keine doppelte Logik. ESLint, knip und depcruise sind grün. |
| 10 | Abhängigkeiten | ✅ | Keine neuen Pakete. |
| 11 | Fehler | ✅ | `content diff` meldet Fehler mit Datei und ohne Stacktrace. Die Sperrliste bricht mit Grund ab, ohne den Inhalt zu nennen. Nichts wird verschluckt. |
| 12 | Doku | ✅ | Runbooks `historien-scan.md` und `cwk-sync.md`, `plan.md` (AK-16) und `zeiten.md` sind nachgezogen; die Summen T-05 0:10, T-06 0:07, T-07 0:02 und T-08 0:02 passen zu den neuen Zeilen. Der CHANGELOG fehlt noch, siehe Befund 3 (⚪). |

### Zusammenfassung für den Inhaber
Die drei Korrekturen schließen alle offenen Punkte aus den letzten Reviews. Ein zurückgezogener Post blockiert keinen Tag mehr, auch dann nicht, wenn er selbst geprüft wird. Ein unsichtbares Steuerzeichen in der Sperrliste führt jetzt zu einem sauberen Abbruch, und die vertraulichen Begriffe erscheinen nicht mehr im öffentlichen Protokoll. Ein falsch platziertes „Urteil: veto“ im Konferenz-Protokoll wird gemeldet, und Interview-Antworten, die vom Mac kopiert wurden, findet die Leck-Prüfung jetzt auch. Der Vergleich von Entwurf und Fassung nennt bei kaputten Dateien die betroffene Datei und zeigt neben der Prozentzahl die Zahl der geänderten Wörter. Das Risiko ist gering. Es bleiben drei Kleinigkeiten: eine Variante, wie ein Veto im Protokoll noch durchrutschen kann (sinnvoll mit T-22 zu klären), ein Grammatikfehler in der Ausgabe und zwei fehlende CHANGELOG-Sätze. Zum Ausprobieren: `content diff` mit einer leicht geänderten Fassung eines langen Posts aufrufen und prüfen, ob die Zahl der Wortänderungen stimmt.

Dateien:
- /home/user/werkstatt/tools/content/src/schedule.ts
- /home/user/werkstatt/tools/content/src/conference.ts (Befund 1)
- /home/user/werkstatt/tools/content/src/leak.ts
- /home/user/werkstatt/tools/content/src/public.ts
- /home/user/werkstatt/tools/content/src/cli.ts (Befund 2)
- /home/user/werkstatt/tools/content/src/diff.ts
- /home/user/werkstatt/tools/public-scan/src/blocklist.ts
- /home/user/werkstatt/tools/public-scan/src/cli.ts
- /home/user/werkstatt/docs/runbooks/historien-scan.md
- /home/user/werkstatt/docs/runbooks/cwk-sync.md
- /home/user/werkstatt/CHANGELOG.md (Befund 3)

Hinweis zur Umgebung: Im Arbeitsverzeichnis `/home/user/werkstatt` war `git status` während des Reviews sauber; die angekündigte unfertige T-09-Arbeit habe ich dort nicht gesehen. Unabhängig davon habe ich ausschließlich im isolierten Stand geprüft.

Gedächtnis: Nichts daraus verwendet. Die einzige Notiz betrifft diese Aufgabe nicht.
