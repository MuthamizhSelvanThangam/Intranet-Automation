# Jenkins Pipeline Template

Place the `Jenkinsfile` here when wiring the framework into Jenkins.
Use the `agent any` label and run:

```groovy
sh 'npm ci'
sh 'npx playwright install --with-deps'
sh 'npx playwright test'
```

Archive the same artifact folders listed in `CICD/README.md`.
