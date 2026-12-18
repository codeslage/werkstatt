# Persönliche Claude-Code-Konfiguration

Meine Arbeitsweise mit Claude Code, für alle Projekte und alle Rechner gleich. Sie ist bewusst öffentlich: Wer sehen will, wie ich mit KI arbeite, findet hier die Anweisungen, die Claude in jeder Sitzung bekommt.

| Datei           | Wofür                                                                                   |
| --------------- | --------------------------------------------------------------------------------------- |
| `CLAUDE.md`     | persönliche Anweisungen: Sprache und Grundsätze, die in jedem Projekt gelten            |
| `modelle.md`    | welches Modell welche Arbeit übernimmt, mit Ausweichmodell; von `CLAUDE.md` eingebunden |
| `settings.json` | allgemeingültige Einstellungen, ohne Secrets und ohne Rechnerspezifisches               |
| `skills/`       | eigene Skills, je Skill ein Ordner                                                      |
| `install.sh`    | Installation auf macOS (und Linux), braucht `jq`                                        |
| `install.ps1`   | Installation auf Windows (PowerShell 5.1, ohne Adminrechte und ohne Entwicklermodus)    |

Regeln eines Projekts (`CLAUDE.md` und `CONSTITUTION.md` im jeweiligen Repo) gehen dieser Datei vor.

## Installieren

macOS:

```sh
./claude-config/install.sh                       # Repo = dieses Repo, privates Repo = ../internal
./claude-config/install.sh --repo <pfad> --internal <pfad>
```

Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File .\claude-config\install.ps1
powershell -ExecutionPolicy Bypass -File .\claude-config\install.ps1 -Repo <pfad> -Internal <pfad>
```

Was die Skripte tun:

1. `~/.claude/CLAUDE.md` enthält danach nur Importzeilen: `@<repo>/claude-config/CLAUDE.md` und, falls vorhanden, die private Ergänzung `@<internal>/claude/local.md`. Ohne das private Repo fehlt nur diese zweite Zeile.
2. `settings.json` wird tief in `~/.claude/settings.json` eingemischt: Verschachtelte Objekte wie `permissions` werden zusammengeführt, bei gleichen Schlüsseln gewinnt das Repo (Listen wie `permissions.deny` werden ersetzt, nicht ergänzt). Alle anderen Schlüssel des Rechners bleiben. Ist die vorhandene Datei kein gültiges JSON, bricht das Skript ab, ohne etwas zu schreiben.
3. Jeder Ordner unter `skills/` wird nach `~/.claude/skills/` verlinkt (macOS: symbolischer Link, Windows: Junction). Ein `git pull` aktualisiert die Skills ohne neue Installation.

Die Skripte sind idempotent. Was sie ersetzen würden, verschieben sie vorher in einen eigenen Ordner je Lauf unter `~/.claude/config-backups/`; gelöscht oder überschrieben wird nichts. Nach einem `git pull` mit geänderter `settings.json` oder neuen Skills das Skript erneut ausführen.

## Was nie hierher gehört

Rechnernamen, lokale Pfade, Adressen, Konten, Arbeitgeber, Kunden und alle Laufzeitdaten von Claude Code (`.credentials.json`, `projects/`, `sessions/`, `cache/`; siehe `.gitignore`). Rechnerspezifisches liegt im privaten Repo und wird nur optional importiert.
