---
name: constructive-devnet-release
description: Use when asked to cut a Constructive Hub release or deploy a Hub version to devnet through GitHub Actions.
---

# Release and deploy to devnet

Use GitHub Actions on `main` in `constructive-io/constructive-hub` and `constructive-io/constructive-cloud`. Follow each exact run ID. Resume interrupted runs instead of dispatching twice.

1. **Release.** Use the requested tested Hub commit or the latest qualified commit on main. Reuse its published tag. For a new release, run Hub `release-images.yml` with `hub_commit` (full SHA) and `version` (requested vX.Y.Z or next unused patch). Check `candidate.json` matches the commit. Stop here for release-only requests.
2. **Promote.** To deploy an existing version, start with its candidate. If Cloud’s `deploy/release.yaml` already matches, skip promotion. Otherwise run Cloud `release-promotion.yml` with `hub_version`. Review the PR and checks. Merge when authorized or return its link.
3. **Certify.** Verify the pins on current Cloud main. Use its full SHA as `cloud_sha` and its successful `deploy-contract.yml` run ID as `contract_run`. Dispatch certification if missing.

## Deploy

Wait for other devnet deployments and QA to finish. Use Cloud `deploy-devnet.yml` with both values above.

- **Plan** with `operation=plan` and `mode=auto`. Review the actions. If there are no changes, skip to proof. A wipe deletes devnet data. Follow the [deployment policy](https://github.com/constructive-io/constructive-cloud/blob/main/docs/policies/environment-deployment-authorization.md) and user limits.
- **Apply** with `operation=apply` and the plan’s resolved `mode`, `digest` and exact `confirmation`. Replan if main or the plan changes.
- **Verify** the run’s `receipt.json` matches the SHA and shows `applied=true` and `proven=true`. If nothing changed or only verification failed after apply, run `operation=prove` and check `proven=true`.

Report the Hub version, Cloud SHA, run links and verification result. Keep QA separate and leave staging untouched.
