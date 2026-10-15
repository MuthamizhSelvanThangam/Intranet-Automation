# Secrets

This folder holds **placeholder** files for secrets used by the automation
framework. Never commit real credentials, tokens, or connection strings.

## Workflow

1. Copy `Secrets.example.env` to `Secrets.env`.
2. Fill in the real values locally.
3. `Secrets.env` is ignored by `.gitignore` and must **never** be committed.

In CI/CD, provide the equivalent values as pipeline / repository secrets.
