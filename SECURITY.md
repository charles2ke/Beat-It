# Security policy

## Supported version

Security fixes are made to the latest version on the default branch.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's **Report a vulnerability** option in the repository's Security tab. Do not include exploit details or sensitive information in a public issue. Reports are reviewed as time permits; include the affected URL or file and steps to reproduce when safe to do so.

## Security notes

Beat It is a static website with no accounts or application server. The optional `NCBI_API_KEY` is consumed only by the data updater and should be stored as a GitHub Actions secret, never committed to the repository. CI audits npm dependencies, and GitHub Actions dependencies are monitored by Dependabot.
