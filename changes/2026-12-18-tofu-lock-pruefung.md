# Change: OpenTofu-Lock-Dateien vor dem Merge prüfen

> Klasse: **K** · Status: **Umgesetzt** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.1.0), [Änderungsklassen – Abhängigkeits-Updates per Dependabot](../docs/prozess/aenderungsklassen.md#abhängigkeits-updates-per-dependabot), [Retro 06](../specs/06-webseite/retro.md)
> Notfall: nein

## Ziel

Beim Update des Cloudflare-Providers auf 5.29.0 in #22 blieb die alte Versionseinschränkung in der Lock-Datei stehen und ein Hash fehlte. #86 korrigierte die Datei. Die CI soll künftig vor dem Merge sowohl eine veraltete Einschränkung als auch einen fehlenden Hash für die CI-Plattform erkennen.

## Änderung

Der Job „Infra-Tests“ in `.github/workflows/ci.yml` prüft für `infra/tofu/bootstrap` und `infra/tofu/live`, ob die Lock-Datei eingecheckt ist. Er führt `tofu providers lock -platform=linux_amd64` aus und bricht bei einem Diff zu `HEAD` ab. Der Job zählt zum Pflicht-Check `ci-ok`.

Die Negativprobe mit OpenTofu 1.13.1 zeigte, dass `tofu init -backend=false` eine veraltete Einschränkung unverändert lässt. Deshalb erfolgt der Vergleich nach `providers lock`. Der gemeinsame Workflow anderer Projekte bleibt unverändert.

Das [Runbook](../docs/runbooks/tofu-state.md) beschreibt die lokale Prüfung und Korrektur und verweist auf die Einstufung von Provider-Updates als Klasse K. Keine neuen Abhängigkeiten oder Secrets. Ein `tofu plan` entfällt, da sich weder Ressourcen noch Provider-Konfiguration ändern.

## Risiko & Rückweg

Ein Ausfall der Provider-Registry kann einen sonst gültigen PR blockieren. In diesem Fall den Job nach Behebung der Störung erneut starten. Vorhandene Hashes anderer Plattformen dürfen erhalten bleiben. Bei Fehlalarmen den PR per Revert zurücknehmen. Der Zustand der Infrastruktur bleibt unverändert.

## Nachweis

| Prüfung                                                              | Testart       | Ergebnis                                            |
| -------------------------------------------------------------------- | ------------- | --------------------------------------------------- |
| In einer Kopie nur `constraints` auf 5.28.0 setzen                   | Negativprobe  | CI-Schritt endet mit Exit 1, Diff auf 5.29.0        |
| Nur den mit `tofu providers mirror` ermittelten Linux-Hash entfernen | Negativprobe  | CI-Schritt endet mit Exit 1, genau ein Hash ergänzt |
| Beide unveränderten Lock-Dateien                                     | Positivprobe  | Exit 0, kein Diff                                   |
| `pnpm test:infra hcl.test.ts`                                        | automatisiert | vor Umsetzung 1 rot, danach 12 grün                 |
| `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm spellcheck`        | automatisiert | grün, 629 Unit-Tests                                |
| `pnpm test:infra` ohne Secrets                                       | automatisiert | 84 grün, 24 rot, 36 übersprungen                    |

Die 41 Tests für HCL und die Workflows im Infra-Job sind grün. Die Fehler im Gesamtlauf betreffen externe Prüfungen von Cloudflare, dem Docs-Portal und weiteren GitHub-Repos (fehlende Zugangsdaten, HTTP 403/404 und abweichender PR-Status).

## Constitution-Kurzcheck

- ✅ II – Beide Fehler vor der Umsetzung einzeln nachstellen.
- ✅ V, VI, X – Prüfung ohne Backend, Secrets oder Eingriff in Ressourcen.
- ✅ XI, XII – Vorhandenes OpenTofu nutzen und das Runbook im selben PR ergänzen.

## Review

Ergebnis des Agents `code-reviewer` (unverändert, Durchlauf 1 auf `84bb2cf`):

Ergebnis: ✅ mergebar

| #   | Grad | Datei:Zeile                       | Befund                                                                                                                                                                                                                                                                                   | Fehlerfall                                                                                                                                                                                                                       | Artikel |
| --- | ---- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | 🟡   | `specs/06-webseite/retro.md:99`   | Die Retro-Zeile zu den OpenTofu-Lock-Dateien steht noch auf „Prüfung bei Dependabot offen“. Genau diesen offenen Punkt erledigt der PR. #86 hat dieselbe Zeile im eigenen PR nachgetragen (Commit dd2bf62).                                                                              | Nach dem Merge zeigt die Retro einen offenen Punkt, der schon erledigt ist. Wer die offenen Retro-Punkte auswertet, plant die Prüfung ein zweites Mal ein.                                                                       | XII     |
| 2   | ⚪   | `infra/tests/hcl.test.ts:126-131` | Der neue Test prüft nur, ob bestimmte Zeilen in `ci.yml` vorkommen. Ob eine falsche Lock-Datei wirklich abgelehnt wird, prüft er nicht. Das echte Verhalten belegen die manuellen Proben auf der Change-Seite. Zusätzlich steht der Test als einziger außerhalb eines `describe`-Blocks. | Jemand schreibt den Schritt um, etwa mit `\|\| true` in einer neuen Zeile oder mit `continue-on-error: true` am Schritt. Die drei geprüften Zeilen bleiben dabei stehen, der Test bleibt grün, und die Prüfung wirkt nicht mehr. | II      |

Checkliste des Agents: Auftrag ✅ · Korrektheit ✅ (Negativprobe selbst wiederholt: Einschränkung auf 5.28.0 gesetzt, `providers lock` setzt 5.29.0, Diff zu HEAD, Schritt schlägt fehl) · Tests ✅ · Eingaben – · Sicherheit ✅ · Datenschutz – · Mensch im Loop – · Zerstörerisches ✅ · Code-Qualität ✅ · Abhängigkeiten ✅ · Fehler ✅ (Job „Infra-Tests“ in `needs` von `ci-ok`) · Doku ❌ (Befund 1). Alle CI-Checks auf `84bb2cf` grün.

**Nachtrag:** Befund 1 wird mit PR #131 erledigt: Dort steht die Zeile in der Retro 06 auf „ja: Lock-Datei korrigiert in #86; Prüfung: Change `2026-12-18-tofu-lock-pruefung`“. Befund 2 (Hinweis) bleibt vorerst; die Wirkung belegen die Negativproben.

## Freigabe

Freigegeben durch den Inhaber am 2026-12-18.

## Arbeitszeit

Modell: GPT-6.3 Astra (Codex)

- Vorbereitung und Entwurf: 12:05:35 bis 12:06:03 Uhr (CET).
- Umsetzung, Tests und Dokumentation: 12:10:23 bis 12:12:44 Uhr (CET).
