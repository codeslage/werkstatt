variable "account_id" {
  description = "Cloudflare-Konto-ID (kein Secret, aber intern: nie ins Repo; kommt als TF_VAR_account_id aus der .env)."
  type        = string
}

variable "state_passphrase" {
  description = "Passphrase für die State-Verschlüsselung (TF_VAR_state_passphrase aus der .env, zusätzlich im Passwortmanager)."
  type        = string
  sensitive   = true
}

variable "access_emails" {
  description = "Mail-Adressen mit Zugang zum internen Docs-Portal (personenbezogen: nie ins Repo; TF_VAR_access_emails aus der .env, als JSON-Liste)."
  type        = list(string)
  sensitive   = true

  validation {
    condition     = length(var.access_emails) > 0 && alltrue([for address in var.access_emails : can(regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", address))])
    error_message = "access_emails muss mindestens eine gültige Mail-Adresse enthalten."
  }
}
