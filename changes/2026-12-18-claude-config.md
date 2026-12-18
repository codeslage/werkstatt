# Change: Persönliche Claude-Code-Konfiguration in `claude-config/`

> Klasse: **K** · Status: **Entwurf** · Stand: 2026-12-18
> Bezug: `CONSTITUTION.md` (v1.1.0), `docs/prozess/aenderungsklassen.md`
> Notfall: nein

**Einstufung K:** Neue Konfiguration mit Wirkung auf Sicherheit (`permissions.deny` für `.env`-Dateien) und zwei Install-Skripte, die `~/.claude` auf jedem Rechner verändern. Keine neuen AKs für Nutzer, Aufwand unter einem Tag. Damit mehr als M und weniger als V.

## Ziel

Die persönliche Claude-Code-Konfiguration (Anweisungen, Einstellungen, Skills) soll auf allen Rechnern des Inhabers gleich sein und per `git pull` aktuell bleiben. Der allgemeine Teil ist die Arbeitsweise des Inhabers und wird bewusst öffentlich geteilt (Artikel XII). Rechnerspezifisches liegt privat in `codeslage/internal` (`claude/local.md`) und wird nur eingebunden, wenn es vorhanden ist.

## Änderung

1. **Ort `claude-config/`** (eigener Ordner statt `cwk/`): `cwk/` ist der Werkzeugkasten für **Projekt-Repos** und wird per Manifest und Sync in jedes Projekt kopiert. Die persönliche Konfiguration gilt dagegen für die **Person** über alle Projekte und darf nicht in Projekt- oder Kunden-Repos landen (Artikel XIII).
2. **Inhalt:** `CLAUDE.md` (Sprache und projektübergreifende Grundsätze, kurz, ohne das Projekt-`CLAUDE.md` zu wiederholen), `settings.json` (nur `permissions.deny` für `.env` und zwei Benachrichtigungen aus der bisherigen Einstellung des Mac), `skills/.gitkeep`, `README.md`, `.gitignore` für Laufzeitdaten von Claude Code.
3. **Install-Skripte:** `install.sh` (macOS, braucht `jq`, ab macOS 15 vorinstalliert) und `install.ps1` (Windows PowerShell 5.1, ohne Admin und Entwicklermodus; Skills als Junction). Beide schreiben `~/.claude/CLAUDE.md` als reine Importdatei, mischen `settings.json` ein (Schlüssel aus dem Repo gewinnen), verlinken Skills, sichern Ersetztes nach `~/.claude/config-backups/<Zeitstempel>/` und sind idempotent.
4. **Test zuerst bzw. mit dem Code:** `claude-config/install.test.ts` prüft `install.sh` gegen ein Schein-Repo und ein Schein-`HOME`; `vitest.config.ts` nimmt `claude-config/` in die Gruppe „unit“ auf.
5. **`.gitattributes`:** `*.ps1 eol=crlf`, `*.sh eol=lf`.
6. **Doku:** `claude-config/README.md`, Eintrag in `CHANGELOG.md` unter „Hinzugefügt“.

Nicht Teil dieser Änderung: eigene Skills oder Agents (Ordner bleibt leer), `.editorconfig` (CWK-Datei, gilt für alle Projekte; für `*.ps1` bleibt sie bei LF, Git setzt CRLF beim Auschecken).

## Risiko & Rückweg

- **Risiko:** Ein Install-Lauf überschreibt Einstellungen eines Rechners. Gegenmaßnahme: Ersetztes wird vorher gesichert, andere Schlüssel in `settings.json` bleiben erhalten, ein Test belegt beides.
- **Risiko:** Private Angaben gelangen in die öffentliche Datei. Gegenmaßnahme: nur allgemeine Grundsätze; Öffentlich-Scan im Pre-Commit-Hook und in der CI; Prüfung durch den Inhaber vor dem Push.
- **Risiko:** `install.ps1` ist nur gelesen, nicht ausgeführt (auf dem Mac gibt es kein PowerShell). Erster Lauf auf Windows ist der manuelle Test.
- **Rückweg:** PR zurücknehmen; auf einem Rechner `~/.claude/CLAUDE.md` und `settings.json` aus `~/.claude/config-backups/` zurückholen bzw. die Links unter `~/.claude/skills/` entfernen.

## Nachweis

| Prüfung                                                                               | Testart       | Ergebnis                                |
| ------------------------------------------------------------------------------------- | ------------- | --------------------------------------- |
| Ohne privates Repo nur ein Import, mit `claude/local.md` zwei                         | automatisiert | ✅ grün                                 |
| Bestehende `CLAUDE.md` gesichert, `settings.json` gemischt (fremde Schlüssel bleiben) | automatisiert | ✅ grün                                 |
| Skills werden verlinkt                                                                | automatisiert | ✅ grün                                 |
| Zweiter Lauf ändert und sichert nichts                                                | automatisiert | ✅ grün                                 |
| Installation auf dem Mac, `~/.claude/CLAUDE.md` importiert richtig                    | manuell       | offen (nach dem Commit)                 |
| `install.ps1` auf beiden Windows-Rechnern                                             | manuell       | offen (Inhaber)                         |
| CI im PR grün                                                                         | automatisiert | offen (kein PR auf Wunsch des Inhabers) |

## Constitution-Kurzcheck

Nur Artikel mit Bezug: II (Tests für `install.sh`, manueller Test für `install.ps1`) ⚠️ Windows noch offen, V (nichts wird gelöscht, nur gesichert) ✅, VI (keine Secrets, `.gitignore` für Laufzeitdaten) ✅, XI (keine neue Abhängigkeit; `jq` ist im System) ✅, XII (öffentlich, README und CHANGELOG im selben PR) ✅, XIII (getrennt vom CWK, nichts Rechnerspezifisches) ✅, XV (zwei kurze Skripte, kein toter Code) ✅.

## Review

Ergebnis des Agents `code-reviewer` (unverändert eingefügt).

## Freigabe

Freigegeben durch den Inhaber am: offen
