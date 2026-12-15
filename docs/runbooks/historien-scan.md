# Runbook: Historien-Scan

> Stand: 2026-12-06 (Projekt-Repos zentral in `platform`, Plan 05 T-22) · Bezug: `docs/prozess/governance.md` (Öffentlich vs. intern), AK-24, Constitution V und VI

## 1. Was läuft

`.github/workflows/history-scan.yml` scannt am 1. jedes Monats (04:23 UTC) und auf Knopfdruck die **gesamte Historie aller Branches** mit gitleaks, den eigenen Regeln aus `.gitleaks.toml` und der Sperrliste (GitHub Secret `PUBLIC_BLOCKLIST`).

Der Scan in der CI (`cwk-rules.yml`, Job „Secret- und Öffentlich-Scan“) prüft bei jedem PR dasselbe. Der monatliche Lauf ist dafür da, dass neue gitleaks-Regeln oder neue Sperrbegriffe auch dann auf alte Commits angewendet werden, wenn gerade kein PR läuft.

Manuell starten: Actions → „Historien-Scan“ → Run workflow. Mit Haken bei `simulate_failure` bricht der Lauf absichtlich ab; so lässt sich die Fehler-Mail testen (AK-27). Lokal: `node tools/public-scan/src/cli.ts git . --require-blocklist` (Sperrliste aus `.sperrliste`).

**Projekt-Repos** scannt `history.yml` in `codeslage/platform` zentral, am 2. jedes Monats (04:29 UTC) und auf Knopfdruck (Plan 05, T-22, AK-22). Öffentliche Repos prüft er wie oben mit Sperrliste, private nur auf Secrets (`--secrets-only`, Plan 05 v4.6). Das Log nennt nur, in welchen Repos es Funde gibt. Regel, Datei und Commit zeigt der lokale Lauf: das Repo klonen und mit `--report <datei>` scannen, dann nur `RuleID`, `File`, `StartLine` und `Commit` aus dem Bericht ansehen, nie den Treffer selbst.

## 2. Wenn er rot ist

GitHub schickt bei einem fehlgeschlagenen geplanten Lauf eine Mail (AK-27, nachgewiesen am 2026-11-18, Protokoll T-41). Das Log nennt nur die Zahl der Treffer (`leaks found: N`), keine Details. Regel, Datei und Commit zeigt der lokale Lauf mit `--report <datei>`; daraus nur `RuleID`, `File`, `StartLine` und `Commit` ansehen, nie den Treffer selbst.

1. **Fehlalarm?** Lokal mit demselben Befehl nachvollziehen. Ist der Treffer harmlos (z. B. eine Rollenadresse), die Ausnahme in `.gitleaks.toml` per PR ergänzen, mit Begründung. Betrifft er nur ein Projekt-Repo (z. B. einen Platzhalter in dessen `.env.example`), gibt das Repo ihn selbst per `.gitleaksignore` frei (Fingerprint aus dem Bericht, PR mit Begründung). Das gilt in seiner CI und im zentralen Scan.
2. **Secret oder Token:** sofort widerrufen bzw. rollen (`docs/runbooks/token-erneuerung.md`), dann `docs/secrets.md` anpassen. Was öffentlich war, gilt als bekannt.
3. **Interne Angabe** (Konto, Registrar, IP, Kontaktdaten): Angabe aus dem aktuellen Stand entfernen und nach `codeslage/internal` verschieben (PR). Ob die Historie umgeschrieben wird, entscheidet der Inhaber ausdrücklich für genau diesen Fall (Constitution V); vorher zeigen, welche Commits und Branches betroffen sind.
4. Im Protokoll (`docs/protokolle/`) festhalten, was gefunden und was getan wurde.

## 3. Wenn er ohne Scan abbricht oder ausbleibt

- Rot mit `Sperrliste fehlt … Abbruch` (Exit 2): Secret `PUBLIC_BLOCKLIST` fehlt oder ist leer, aus `.sperrliste` neu setzen.
- Rot mit `Sperrliste enthält einen Begriff mit ''' …` oder `… mit Steuerzeichen …` (Exit 2): Ein Begriff in `.sperrliste` würde die gitleaks-Konfiguration zerstören. Den Begriff ohne `'''` bzw. ohne unsichtbare Zeichen neu schreiben (Datei z. B. mit `cat -A .sperrliste` ansehen), dann `pnpm cwk secrets` erneut ausführen (`cwk-sync.md`, Abschnitt 7). Die Meldung nennt den Begriff absichtlich nicht.
- GitHub pausiert geplante Workflows in Repos ohne Aktivität seit 60 Tagen; dann im Actions-Tab wieder aktivieren.
