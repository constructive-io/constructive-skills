---
name: constructive-functions
description: Build, test, and deploy HTTP cloud functions from constructive-db for queued jobs, synchronous calls, and browser routes.
---

## Create a function

From the `constructive-db` root, follow the repository's [Quickstart](https://github.com/constructive-io/constructive-db#quickstart) to install dependencies, prepare the local PostgreSQL roles, and link the `fun` CLI.

```bash
fun init my-function --surface gql --kind sync --method greet --route /my-function
```

This scaffolds a TypeScript feature at `functions/my-function/`:

```text
functions/my-function/
  handlers/
    handler.json    # Task, inputs/outputs, route and required capabilities
    index.ts        # Method exports
    greet.ts        # Handler implementation
  __tests__/        # Feature tests
  package.json     # Dependencies and test scripts
```

Edit `handlers/greet.ts` for behavior and `handlers/handler.json` for the contract. To add a method, export it through the `methods` map in `handlers/index.ts` and add a matching entry to the manifest's `methods`. The runtime validates declared inputs before calling the handler; throw on execution failure so the platform can record it.

- `--surface gql` uses the tenant's API via `ctx.client` and does not expose a database connection. The `sql` surface additionally provides a platform-managed transaction through `ctx.db`. Neither surface owns schema or migrations.
- `--kind job` queues work, `sync` waits for a result, and `page` serves a browser route. The task in this example is `my-function:greet`; the sync route is `/my-function`.
- Declare capabilities in the manifest. Read tenant settings and secrets with `ctx.config.get(...)` and `ctx.secrets.get(...)`, not from the pod environment.

## Test and run locally

After scaffolding, rerun `pnpm bootstrap` to link the new workspace's dependencies. Make a GitHub token with read access to the seed releases available as `GH_TOKEN` and run the scaffolded tests. They clone a seeded PostgreSQL database and don't need Kubernetes.

```bash
pnpm --filter @constructive-functions/feature-my-function test
```

For a full-stack check, use the local Kind stack from the same repo root. Once the feature's Knative service is running, `fun dev` watches the feature directory and syncs edits into the pod without rebuilding the image.

```bash
fun up
fun status
fun dev my-function
```

Use the existing platform hostname and the feature's registered route to exercise the sync method. Stop the watcher with Ctrl+C; use `fun down` to stop the local stack when done.

## Build and deploy

`fun build-image` generates the runtime package and Dockerfile from the feature and builds its manifest-declared image. To publish to a registry you control, substitute your registry prefix and release tag, then copy the full image reference printed by the build:

```bash
fun build-image --only=my-function --registry "$REGISTRY_PREFIX" --tag "$RELEASE_TAG"
docker push "$BUILT_IMAGE_REF"
```

For a tenant feature, register the published image on the target platform's existing database-scope function plane using its operator-approved registration principal and tenant database ID:

```bash
fun register --apply --scope database --database-id "$TENANT_DATABASE_ID" \
  --as "$REGISTRATION_PRINCIPAL" --registry "$REGISTRY_PREFIX" --image-tag "$RELEASE_TAG"
```

Registration reads the checkout's manifests, not just the one built by `--only`. Use the image prefix and tag for the intended deployment set. On Kubernetes the platform reconciles the deployment into a Knative service; don't hand-write a service manifest. For a routed method, follow the [function routing guide](https://github.com/constructive-io/constructive-db/tree/main/functions#get-a-route-without-inventing-one) to bind it to an existing hostname.

## References

- [Functions in constructive-db](https://github.com/constructive-io/constructive-db/tree/main/functions)
- [Feature runtime contract](https://github.com/constructive-io/constructive-db/blob/main/compute/CONTRACT.md)
- [Hot reload and testing](https://github.com/constructive-io/constructive-db/blob/main/compute/docs/hot-reload-testing.md)
