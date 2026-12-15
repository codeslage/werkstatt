# Cloudflare Access vor dem internen Docs-Portal (Plan 05, Schritt 6, T-31; AK-13, AK-24).
# Geschützt sind alle Wege zur internen Site: die Domain, die `pages.dev`-Adresse und jede Vorschau-Adresse
# (`<hash>.<subdomain>`, `<branch>.<subdomain>`). Die `pages.dev`-Adresse kommt aus dem Attribut `subdomain`,
# weil Cloudflare bei belegtem Namen eine Endung anhängt; infra/tests/docs-internal.test.ts liest dasselbe Attribut.
# Anmeldung per Einmal-Code an die Mail-Adresse; Cloudflare zeigt zusätzlich die Anmeldung mit Cloudflare-Konto. Auf
# jedem Weg zählt nur die Mail-Liste der Policy (docs/runbooks/platform-setup.md, Abschnitt Zero Trust).
# Zugang erteilen und entziehen: docs/runbooks/docs-portal.md.

resource "cloudflare_zero_trust_access_policy" "docs_internal" {
  account_id       = var.account_id
  name             = "Docs intern: Mail-Adresse in Liste"
  decision         = "allow"
  session_duration = "24h"
  include          = [for address in var.access_emails : { email = { email = address } }]
}

resource "cloudflare_zero_trust_access_application" "docs_internal" {
  account_id       = var.account_id
  name             = "Docs intern"
  type             = "self_hosted"
  domain           = cloudflare_pages_domain.docs_internal.name
  session_duration = "24h"

  destinations = [
    { type = "public", uri = cloudflare_pages_domain.docs_internal.name },
    { type = "public", uri = cloudflare_pages_project.docs_internal.subdomain },
    { type = "public", uri = "*.${cloudflare_pages_project.docs_internal.subdomain}" },
  ]

  policies = [{ id = cloudflare_zero_trust_access_policy.docs_internal.id, precedence = 1 }]
}
