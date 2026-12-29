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

variable "preview_names" {
  description = "Eigener Name der Adresse je Kennung aus dem privaten Ordner, z. B. vorschau-beispiel."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition = alltrue([
      for id, name in var.preview_names :
      contains(["a", "b"], id) && can(regex("^vorschau-[a-z0-9]([a-z0-9-]{0,50}[a-z0-9])?$", name)) &&
      # Der Standardname einer anderen Kennung würde zwei Projekten dieselbe Adresse geben.
      !contains([for other in ["a", "b"] : "vorschau-${other}" if other != id], name)
    ]) && length(distinct(values(var.preview_names))) == length(var.preview_names)
    error_message = "preview_names erlaubt nur a und b, je mit einem eigenen Namen der Form vorschau-<name> (Kleinbuchstaben, Ziffern, Bindestrich)."
  }
}
