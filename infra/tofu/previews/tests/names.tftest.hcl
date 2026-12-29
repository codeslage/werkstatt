# Läuft ohne Netz zu Cloudflare: Der Provider ist eine Attrappe.
mock_provider "cloudflare" {}

variables {
  account_id       = "beispiel"
  state_passphrase = "nur-fuer-den-test-ohne-state"
  preview_emails   = { a = ["a@example.com"], b = ["b@example.com"] }
}

run "standardadressen" {
  command = plan

  assert {
    condition     = local.preview_domains == { a = "vorschau-a.codeslage.de", b = "vorschau-b.codeslage.de" }
    error_message = "Ohne preview_names gilt vorschau-<kennung>."
  }
}

run "null_wie_leer" {
  command = plan

  variables {
    preview_names = null
  }

  assert {
    condition     = local.preview_domains["b"] == "vorschau-b.codeslage.de"
    error_message = "null muss wie eine fehlende Angabe wirken."
  }
}

run "eigener_name_nur_fuer_b" {
  command = plan

  variables {
    preview_names = { b = "vorschau-beispiel" }
  }

  assert {
    condition     = local.preview_domains == { a = "vorschau-a.codeslage.de", b = "vorschau-beispiel.codeslage.de" }
    error_message = "Der Name darf nur die eigene Adresse ändern."
  }

  assert {
    condition     = cloudflare_zero_trust_access_application.preview["b"].domain == "vorschau-beispiel.codeslage.de"
    error_message = "Die Sperre muss für den eigenen Namen gelten."
  }
}

run "standardname_einer_anderen_kennung" {
  command = plan

  variables {
    preview_names = { b = "vorschau-a" }
  }

  expect_failures = [var.preview_names]
}

run "doppelter_name" {
  command = plan

  variables {
    preview_names = { a = "vorschau-beispiel", b = "vorschau-beispiel" }
  }

  expect_failures = [var.preview_names]
}

run "ungueltiger_name" {
  command = plan

  variables {
    preview_names = { b = "vorschau--" }
  }

  expect_failures = [var.preview_names]
}
