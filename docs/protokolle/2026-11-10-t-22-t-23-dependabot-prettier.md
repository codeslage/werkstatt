# Protokoll T-22/T-23: Dependabot und Prettier

> Datum: 2026-11-10 · Tasks: T-22 (AK-29), T-23 (AK-30) · PR: PR-09

## T-22 Dependabot

1. `.github/dependabot.yml` für npm und GitHub Actions (auch die lokale Action unter `.github/actions/`), wöchentlich.
   - **Cooldown 3 Tage:** Frisch veröffentlichte Versionen werden erst nach drei Tagen vorgeschlagen, wie bei der Wartezeit von pnpm (Lehre aus PR-04).
   - `typescript` bleibt unter 6.1, solange `typescript-eslint` nichts Neueres unterstützt.
   - `typescript-eslint` und `@typescript-eslint/*` kommen als eine Gruppe.
2. Die Ökosysteme `docker` und `terraform` kommen dazu, sobald es Dockerfiles (T-27) bzw. OpenTofu-Code (T-35) gibt. Ohne diese Dateien würde Dependabot einen Fehler melden.
3. Repo-Einstellungen: Schwachstellen-Warnungen waren schon aktiv. **Automatische Sicherheits-Updates sind jetzt eingeschaltet** (API: `enabled: true`).
4. **Offen:** Der Nachweis für AK-29 ist der erste Update-PR von Dependabot nach dem Merge. T-22 bleibt bis dahin 🔄.

## T-23 Prettier

5. Test vor der Konfiguration: TS, JSON, YAML und Markdown, je richtig und falsch formatiert, geprüft mit der Repo-Konfiguration. **Rot**, weil ohne Konfiguration die Prettier-Standards gelten (doppelte Anführungszeichen).
6. `packages/config/prettier.config.js` (Breite 120, einfache Anführungszeichen, Markdown-Fließtext bleibt unverändert) und `.prettierignore` (Lockfile; Reviews als unveränderte Agent-Ausgaben). Danach **grün** (8/8).
7. Einmalige Formatierung des Repos als eigener Commit: 57 Dateien, ohne Leerraum betrachtet fast nur Tabellen-Trennzeilen und Anführungszeichen in YAML-Frontmatter. Danach waren alle Prüfungen grün, auch der Spec-Check auf den neu ausgerichteten Tabellen. Hinweis: Die in Change-Seiten zitierten Reviews sind mit formatiert. Dabei hat sich nur Leerraum geändert, der Wortlaut ist gleich.
8. CI-Job „Format“. Ruleset `main-schutz`: Pflicht-Checks sind jetzt **„Secret- und Öffentlich-Scan“, „Typecheck“, „Lint“, „Knip“, „Modulgrenzen“, „Spec-Check“, „Repo-Einstellungen“, „Format“**. `pnpm test:infra` bestätigt, dass jeder Job Pflicht ist.
9. `tofu fmt` für HCL folgt mit T-37, sobald es OpenTofu-Code gibt.

## Nach dem Review (🔴 1, 🟡 2–4, ⚪ 5–6)

10. **🔴 Governance:** Die einmalige Formatierung hat auch `CONSTITUTION.md`, `docs/prozess/`, `.claude/commands/` und `specs/_vorlagen/` berührt. Es ändert sich nur Leerraum, Kursivschrift (`*…*` → `_…_`) und Anführungszeichen im YAML-Frontmatter, der Wortlaut bleibt gleich. Für diese Dateien braucht es laut `governance.md` die Freigabe des Inhabers, deshalb wird dieser PR nicht selbst gemergt. **Entscheidung des Inhabers am 2026-11-10: freigegeben.** Keine Versionserhöhung der Constitution, weil sich nicht einmal die Formulierung ändert (PATCH wäre „nur Formulierung“); Vermerk im Changelog.
11. T-22: Die Ist-Zeit bleibt leer, solange T-22 🔄 ist (Regel aus Review T-12-2: Ist erst bei Abschluss). Die bisherige Zeit steht in `zeiten.md`.
12. T-23 war zum Zeitpunkt des Reviews noch nicht nachgetragen. Das ist inzwischen erledigt (✅, Ist 0,25).
13. T-27 und T-37 nennen jetzt ausdrücklich, dass das Dependabot-Ökosystem `docker` bzw. `terraform` ergänzt wird (AK-29).
14. ⚪ Change-Seiten in `changes/` werden mit formatiert, auch die darin zitierten Reviews. Der Wortlaut bleibt erhalten, nur Leerraum kann sich ändern. Das wird bewusst so gelassen, weil die Change-Seiten auch eigenen Text enthalten.

## Nachweis AK-29 (2026-11-12)

15. **Erster Dependabot-PR:** codeslage/werkstatt#15 „Bump @types/node from 24.19.2 to 26.6.6“, erstellt am 2026-11-10 um 13:49 UTC, also wenige Minuten nach dem Merge von `dependabot.yml`. Damit ist belegt, dass Updates automatisch als PR kommen.
16. Dabei sind zwei Lücken aufgefallen:
    - **`@types/node` 26 passt nicht zu Node 24.** Major-Updates von `@types/node` sind jetzt ausgenommen, Updates innerhalb von 24.x kommen weiter. PR #15 wird ungemergt geschlossen.
    - **Secret-Scan auf Dependabot-PRs rot:** Workflows, die Dependabot auslöst, bekommen aus Sicherheitsgründen keine normalen Actions-Secrets, also auch nicht `PUBLIC_BLOCKLIST`. Der Scan bricht dann absichtlich ab. Abhilfe: Das Secret wird zusätzlich als **Dependabot-Secret** gesetzt (Schritt des Inhabers, `docs/secrets.md`).
17. Nach dem Review: Laut Plan wird AK-29 **je Ökosystem** nachgewiesen. Belegt ist bisher nur npm (#15). T-22 bleibt deshalb 🔄, bis für `github-actions` ein Update-PR oder ein beobachteter Lauf ohne Updates belegt ist. `docker` und `terraform` werden in T-27 bzw. T-37 ergänzt und dort beobachtet.
18. `docs/secrets.md` nennt das Dependabot-Secret jetzt richtig als **noch offen**.
19. PR #15 ist noch offen. Das Schließen per CLI hat die Rechteprüfung der Sitzung blockiert. Es übernimmt der Inhaber, oder Dependabot schließt den PR selbst, sobald die Ausnahme auf `main` ist.

## Nachtrag 2026-11-18

20. **`github-actions`:** Dependabot-Läufe „github_actions in /., /.github/actions/*“ am 2026-11-10, 2026-11-12 und 2026-11-17 erfolgreich, jeweils ohne Update-PR (alle Actions aktuell). Das ist der in Schritt 17 genannte „beobachtete Lauf ohne Updates“. PR #15 ist geschlossen. `docker` folgt mit T-27, `opentofu` ist in T-37 belegt. T-22 ✅.

## Nachtrag 2026-12-13

21. **`github-actions`, erster Update-PR:** #106 (`actions/setup-node` 7.1.0 → 7.2.0), von Dependabot am 2026-12-11 geöffnet. Dependabot hat das Update auf zwei PRs je Verzeichnis verteilt (#106 für `/`, #108 für `/.github/actions/setup`). Nach dem Change `2026-12-13-dependabot-cwk-dateien` verlangt `action-pins.test.ts` einen einheitlichen Pin, auch in der CWK-Quelle `cwk/files/.github/workflows/ci.yml`. Deshalb wurde #108 in #106 zusammengeführt und die Quelle mitgezogen. Review: `specs/04-fundament/reviews/dependabot-106.md`. Damit ist AK-29 für `github-actions` mit einem echten Update-PR belegt. `docker` und `docker-compose` bleiben offen; für `docker-compose` liegt #94 (postgres) vor.
