variable "account_id" {
  description = "Cloudflare-Konto-ID (kein Secret, aber intern: nie ins Repo; kommt als TF_VAR_account_id aus der .env)."
  type        = string
}

variable "state_passphrase" {
  description = "Passphrase für die State-Verschlüsselung (TF_VAR_state_passphrase aus der .env, zusätzlich im Passwortmanager)."
  type        = string
  sensitive   = true
}

variable "preview_emails" {
  description = "Mail-Adressen je Vorschau aus dem privaten Ordner."
  type        = map(list(string))
  sensitive   = true

  validation {
    condition = try(alltrue([
      for id, addresses in var.preview_emails : contains(["a", "b"], id) && try(
        length(addresses) > 0 && alltrue([
          for address in addresses : can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", address))
        ]),
        false
      )
    ]), false)
    error_message = "preview_emails erlaubt nur a und b und braucht je Kennung mindestens eine gültige Mail-Adresse."
  }
}
