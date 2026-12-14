# Öffentliches Docs-Portal docs.codeslage.de auf Cloudflare Pages (Plan 05, Schritt 5, T-27; ADR 0013).
# Direct Upload: kein `source`-Block, `portal.yml` in codeslage/platform lädt den fertigen Build hoch (T-28).
# Name wie bei der Webseite mit Präfix, weil die `pages.dev`-Adresse kontoübergreifend eindeutig sein muss.
resource "cloudflare_pages_project" "docs" {
  account_id        = var.account_id
  name              = "codeslage-docs"
  production_branch = "main"
}

resource "cloudflare_pages_domain" "docs" {
  account_id   = var.account_id
  project_name = cloudflare_pages_project.docs.name
  name         = "docs.${local.zone_name}"
}

resource "cloudflare_dns_record" "docs" {
  zone_id = cloudflare_zone.main.id
  name    = "docs.${local.zone_name}"
  type    = "CNAME"
  content = cloudflare_pages_project.docs.subdomain
  ttl     = 1
  proxied = true
}

# Internes Docs-Portal docs-internal.codeslage.de (Plan 05, Schritt 6, T-31): dieselbe App, Inhalt mit
# `cwk collect --visibility internal`, nur nach Anmeldung über Cloudflare Access (access.tf). Präfix wie oben.
resource "cloudflare_pages_project" "docs_internal" {
  account_id        = var.account_id
  name              = "codeslage-docs-internal"
  production_branch = "main"
}

resource "cloudflare_pages_domain" "docs_internal" {
  account_id   = var.account_id
  project_name = cloudflare_pages_project.docs_internal.name
  name         = "docs-internal.${local.zone_name}"
}

resource "cloudflare_dns_record" "docs_internal" {
  zone_id = cloudflare_zone.main.id
  name    = "docs-internal.${local.zone_name}"
  type    = "CNAME"
  content = cloudflare_pages_project.docs_internal.subdomain
  ttl     = 1
  proxied = true
}
