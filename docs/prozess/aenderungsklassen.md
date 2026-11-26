# Änderungsklassen

> Status: **Freigegeben** am 2026-11-05 · Stand: 2026-11-26 (Vorschlag: Klassen heißen Mini · Change · Vorhaben statt M · K · V; vorher: Abschnitt „Abhängigkeits-Updates per Dependabot“, GitHub Actions bleiben Mini)
> Verbindlich über `CONSTITUTION.md`, Artikel I. Änderungen nach `docs/prozess/governance.md`.

## Ziel

Der Prozessaufwand richtet sich nach dem **Risiko** einer Änderung, nicht nach ihrer Größe. Ein einzelnes Wort in einer Firewall-Regel kann riskanter sein als hundert Zeilen Text. Jede Änderung wird nachvollziehbar dokumentiert, aber keine Änderung durchläuft mehr Prozess als nötig.

## Die drei Klassen

| Klasse       | Typische Beispiele                                                                                                       | Prozess                                             | Doku                                                                                                 | Freigabe                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Mini**     | Tippfehler, Texte, Abhängigkeits-Updates (Dependabot), Refactoring ohne Verhaltensänderung                               | CI + Review-Agent                                   | PR-Beschreibung (Was/Warum) + Changelog-Eintrag                                                      | keine (Auto-Merge nach dev)                         |
| **Change**   | Bugfix, Hotfix, kleine Infra-Änderung (Firewall-Regel, DNS-Eintrag, TTL), Konfiguration mit Wirkung auf Sicherheit/Daten | Change-Seite → Test → Umsetzung → CI + Review-Agent | `changes/JJJJ-MM-TT-name.md` (Vorlage `specs/_vorlagen/change.md`), bei Infra mit `tofu plan`-Auszug | **eine** Freigabe des Inhabers auf der Change-Seite |
| **Vorhaben** | neues Feature, neue Komponente, neue AKs, mehr als ca. ein Tag Aufwand                                                   | voller SDD-Ablauf (`sdd-ablauf.md`)                 | Spec, Plan, Tasks, Reviews, Retro                                                                    | Gates laut SDD-Ablauf                               |

Befehle: Mini braucht keinen eigenen Befehl, Change läuft über `/change` (mit Change-Seite), Vorhaben über `/sdd-specify` ff., Hotfixes über `/hotfix`.

**Frühere Namen:** Bis 2026-11-26 hießen die Klassen M, K und V. Ältere Unterlagen (Change-Seiten, Reviews, Protokolle, Changelog) behalten diese Buchstaben: M = Mini, K = Change, V = Vorhaben.

## Einstufung

1. Claude schlägt die Klasse vor und begründet sie in einem Satz.
2. Der Inhaber darf jederzeit **hochstufen**, Claude darf nie selbst herunterstufen.
3. Feste Untergrenzen:
   - Alles, was **Infrastruktur, Sicherheit, Auth, personenbezogene Daten oder Löschungen** berührt, ist **mindestens Change**.
   - Alles mit **neuen Akzeptanzkriterien** oder neuem Verhalten für Nutzer ist ein **Vorhaben**.
4. Stellt sich während der Arbeit heraus, dass die Klasse zu niedrig war: anhalten, hochstufen, im neuen Prozess weitermachen.

## Abhängigkeits-Updates per Dependabot

- **Klasse:** Ein Dependabot-PR ist Mini. Berührt er Infrastruktur oder Sicherheit (Untergrenzen unter „Einstufung“, Nr. 3; z. B. einen OpenTofu-Provider unter `infra/`), gilt die Untergrenze Change: Change-Seite mit `tofu plan`-Auszug und Freigabe des Inhabers vor dem Merge. Updates von GitHub Actions bleiben Mini (Entscheidung des Inhabers vom 2026-11-18): Sie sind per Commit-SHA gepinnt (ein Pin auf ein Tag wie `@v7` reicht dafür nicht), kommen mit Wartezeit (`cooldown`) und gehen durch den Review-Agent.
- **Changelog:** Dependabot kann keinen Changelog-Eintrag schreiben. Claude fasst die gemergten Dependabot-Updates im nächsten eigenen PR zu **einem** Sammeleintrag zusammen, mit Paket, Versionen und allen PR-Nummern; spätestens beim `/release`. Das ersetzt den Eintrag im selben PR.

## Was in jeder Klasse gilt

Die Klassen verkürzen den **Prozess**, nie die Grundsätze:

- Tests beweisen die Änderung (Artikel II) – bei Bugfixes zuerst ein Test, der den Fehler zeigt.
- Review-Agent läuft immer (`code-review.md`).
- Keine Secrets, keine zerstörerischen Aktionen ohne Freigabe (Artikel V, VI).
- Doku im selben PR (Artikel XII).

## Notfall-Änderungen

Bei einem akuten Fehler in prod darf ein Change deployt werden, **bevor** die Change-Seite vollständig ist. Test, Review-Agent und die Freigabe des Inhabers bleiben Pflicht. Die Change-Seite wird innerhalb eines Arbeitstags vervollständigt. Ablauf über `/hotfix` (`release.md`).
