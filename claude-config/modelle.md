# Modellzuordnung

Welches Modell welche Art von Arbeit übernimmt. Die Regeln dazu (Leiter, Ausweichen, Kontingent, Secrets nur lokal, zweite Meinung) stehen im Prozess eines Projekts, z. B. `docs/prozess/sdd-ablauf.md` („Modellwahl“). Abgestimmt am 2026-12-18 zwischen Claude Opus 5.5 und GPT-6.3 Astra, vom Inhaber bestätigt; Routine-Zeile am selben Tag vom Inhaber nach eigenem Vergleich geändert (Change `2026-12-18-routine-sonnet`), Review ohne Qwen (Change `2026-12-18-qwen-review-raus`), Review mit Sol (Change `2026-12-18-review-sol`); die Retro passt sie an.

| Arbeit                                 | Modell                                                                      | Ausweichen                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Spec, Anforderungen                    | Claude Opus 5.5                                                             | Claude Sonnet 5.5                                                               |
| Architektur, Plan                      | Claude Opus 5.5                                                             | GPT-6.3 Astra                                                                   |
| Code-Review                            | GPT-6.2 Sol über Codex (Prüfanweisung `code-reviewer`)                      | Claude Opus 5.5 (`code-reviewer`); zweite Meinung bei Risiko-PRs ebenfalls Opus |
| Komplexe Logik                         | Opus 5.5 oder GPT-6.3 Astra, nach Kontingent                                | das jeweils andere; sehr schwer: beide                                          |
| Routine nach Plan, mit Test            | Claude Sonnet 5.5                                                           | GPT-6.2 Sol, dann Astra/Opus                                                    |
| UI, Frontend                           | GPT-6.3 Astra                                                               | GPT-6.1 Terra                                                                   |
| Bilder                                 | Bildmodell in Codex (verbraucht viel Kontingent)                            | –                                                                               |
| Infrastruktur                          | im Einzelfall: Routine GPT-6.2 Sol, Fehlersuche und Migration GPT-6.3 Astra | Opus 5.5                                                                        |
| Deutsche Texte                         | Claude Opus 5.5                                                             | Claude Sonnet 5.5                                                               |
| Recherche                              | Claude Sonnet 5.5                                                           | Opus 5.5 bei widersprüchlichen Quellen                                          |
| Secrets, sensible Daten                | nur lokal Qwen 4                                                            | Inhaber fragen                                                                  |
| Kleinkram (Suchen, Sortieren, Formate) | Claude Haiku 5.5 oder GPT-6 Luna                                            | –                                                                               |

- **Daten Dritter** (Kunden, Besucher): Cloud-Modelle aus Consumer-Tarifen (Claude Pro, ChatGPT Plus) nur mit Auftragsverarbeitungsvertrag; sonst nur lokal.
- **Nicht im Routing:** Claude Fable 5.2. Im Tarif Pro kostet es von Anfang an Zusatzguthaben; nur mit ausdrücklichem Auftrag.
- **Lokal:** OpenCode mit `ollama/qwen4-iq2m-32k` (32k Kontext, das Kontextpaket muss hineinpassen). Vorher prüfen: `curl -s localhost:11434/api/version`, sonst `brew services run ollama`. Auf einem Rechner ohne Ollama oder wenn er aus ist: Ausweichmodell oder fragen.
- **Lokal nur, wenn nötig:** Qwen 4 lokal kommt nur für Secrets und sensible Daten oder für Läufe ohne Zeitdruck (über Nacht) zum Einsatz. Im Vergleich am 2026-12-18 war es beim Programmieren deutlich langsamer als Sonnet 5.5 (13 Minuten für rund 45 Zeilen samt Tests), bei geringer Ersparnis.
- **Kontingent ablesen** (ungefähr reicht): Codex schreibt den Stand in seine Sitzungsprotokolle (`~/.codex/sessions/…`, Feld `rate_limits`, `used_percent` für 5 Stunden und Woche). Claude: `/usage` in Claude Code, sonst den Inhaber fragen. Weniger als etwa ein Viertel der Woche übrig: auf das andere Abo ausweichen.
