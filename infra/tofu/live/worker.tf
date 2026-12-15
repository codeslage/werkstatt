# Webhook-Worker docs-trigger.codeslage.de (Plan 05, Schritt 7, T-38; ADR 0013): Der Organisations-Webhook meldet
# jeden Push, der Worker startet portal.yml bzw. sync.yml in codeslage/platform (apps/docs-trigger).
# Der Code kommt unverändert aus apps/docs-trigger/src (JavaScript, kein Build-Schritt); jede Datei ist ein Modul.
locals {
  docs_trigger_src = "${path.module}/../../../apps/docs-trigger/src"
}

resource "cloudflare_workers_script" "docs_trigger" {
  account_id         = var.account_id
  script_name        = "docs-trigger"
  main_module        = "index.js"
  content_file       = "${local.docs_trigger_src}/index.js"
  content_sha256     = filesha256("${local.docs_trigger_src}/index.js")
  compatibility_date = "2026-12-01"

  files = {
    for name in setsubtract(fileset(local.docs_trigger_src, "*.js"), ["index.js"]) : name => {
      content_file = "${local.docs_trigger_src}/${name}"
      content_type = "application/javascript+module"
    }
  }

  # Die Secrets WEBHOOK_SECRET und GITHUB_TOKEN setzt der Inhaber mit `wrangler secret put` (Runbook
  # docs-portal.md), nicht Tofu: Sonst bräuchte der Drift-Check den GitHub-Token, er darf aber nur Read-only-Tokens
  # haben (infra/tests/drift.test.ts, 04 AK-14). keep_bindings behält sie bei jedem Upload; der Provider wertet nicht
  # verwaltete secret_text-Bindings nicht als Abweichung (Plan 05 v4.10).
  keep_bindings = ["secret_text"]

  # Workers Logs: Der Worker schreibt nur Ergebnis und Grund, nie Nutzdaten (docs/dsgvo.md). Alle Werte stehen
  # ausdrücklich da: Cloudflare füllt fehlende mit Standardwerten auf, sonst zeigt jeder plan eine Abweichung
  # (Protokoll T-36 bis T-39, Punkt 6). Traces bleiben aus.
  observability = {
    enabled            = true
    head_sampling_rate = 1
    logs = {
      enabled            = true
      head_sampling_rate = 1
      invocation_logs    = true
      persist            = true
    }
    traces = {
      enabled            = false
      head_sampling_rate = 1
      persist            = true
    }
  }
}

# Erreichbar nur unter der eigenen Domain. Statt einer Route mit DNS-Eintrag eine Custom Domain: Sie legt DNS und
# Zertifikat selbst an und braucht nur „Workers Scripts Edit“; eine Route bräuchte zusätzlich „Workers Routes Edit“
# auf der Zone (Plan 05 v4.10).
resource "cloudflare_workers_custom_domain" "docs_trigger" {
  account_id = var.account_id
  zone_id    = cloudflare_zone.main.id
  hostname   = "docs-trigger.${local.zone_name}"
  service    = cloudflare_workers_script.docs_trigger.script_name
}

# Keine zweite Adresse unter workers.dev und keine Vorschau-Adressen (Artikel VII).
resource "cloudflare_workers_script_subdomain" "docs_trigger" {
  account_id       = var.account_id
  script_name      = cloudflare_workers_script.docs_trigger.script_name
  enabled          = false
  previews_enabled = false
}
