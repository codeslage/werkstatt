locals {
  zone_name = "codeslage.de"

  # Nur die Kennungen werden für die Adressen der Ressourcen benötigt.
  preview_ids = nonsensitive(toset(keys(coalesce(var.preview_emails, {}))))

  # Ohne eigenen Namen heißt die Adresse vorschau-<Kennung>.
  preview_domains = {
    for id in local.preview_ids : id => "${lookup(var.preview_names, id, "vorschau-${id}")}.${local.zone_name}"
  }
}

data "cloudflare_zone" "main" {
  filter = {
    account = { id = var.account_id }
    name    = local.zone_name
  }
}

resource "cloudflare_pages_project" "preview" {
  for_each = local.preview_ids

  account_id        = var.account_id
  name              = "codeslage-vorschau-${each.key}"
  production_branch = "main"
}

resource "cloudflare_pages_domain" "preview" {
  for_each = local.preview_ids

  account_id   = var.account_id
  project_name = cloudflare_pages_project.preview[each.key].name
  name         = local.preview_domains[each.key]
}

resource "cloudflare_dns_record" "preview" {
  for_each = local.preview_ids

  zone_id = data.cloudflare_zone.main.id
  name    = cloudflare_pages_domain.preview[each.key].name
  type    = "CNAME"
  content = cloudflare_pages_project.preview[each.key].subdomain
  ttl     = 1
  proxied = true
}
