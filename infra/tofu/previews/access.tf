locals {
  session_duration = "168h"
}

resource "cloudflare_zero_trust_access_policy" "preview" {
  for_each = local.preview_ids

  account_id       = var.account_id
  name             = "vorschau-${each.key}"
  decision         = "allow"
  session_duration = local.session_duration
  include          = [for address in var.preview_emails[each.key] : { email = { email = address } }]
}

# Die Anmeldung nutzt den Einmal-Code aus der Kontoeinstellung (docs/runbooks/platform-setup.md).
resource "cloudflare_zero_trust_access_application" "preview" {
  for_each = local.preview_ids

  account_id       = var.account_id
  name             = "vorschau-${each.key}"
  type             = "self_hosted"
  domain           = cloudflare_pages_domain.preview[each.key].name
  session_duration = local.session_duration

  # Cloudflare kann bei belegtem Projektnamen die Unteradresse ergänzen.
  destinations = [
    { type = "public", uri = cloudflare_pages_domain.preview[each.key].name },
    { type = "public", uri = cloudflare_pages_project.preview[each.key].subdomain },
    { type = "public", uri = "*.${cloudflare_pages_project.preview[each.key].subdomain}" },
  ]

  policies = [{ id = cloudflare_zero_trust_access_policy.preview[each.key].id, precedence = 1 }]
}
