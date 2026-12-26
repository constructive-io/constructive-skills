---
name: constructive-functions
description: Build, test, and deploy HTTP cloud functions from constructive-db for queued jobs, synchronous calls, and browser routes.
---

## Author a function

Start with the [feature authoring guide](https://github.com/constructive-io/constructive-db/blob/main/functions/AGENTS.md) and the [runtime contract](https://github.com/constructive-io/constructive-db/blob/main/compute/CONTRACT.md). Use [checkout](https://github.com/constructive-io/constructive-db/tree/main/functions/checkout) as an in-tree example.

A feature lives under `functions/<name>/`. Its `handlers/handler.json` declares tasks, inputs, outputs, routes, and required capabilities. Its `handlers/index.ts` maps method names to their implementations. The runtime validates inputs before invoking a method. Read tenant settings and secrets through the runtime context, not the pod environment.

## Test and run locally

Follow the [feature testing guide](https://github.com/constructive-io/constructive-db/tree/main/functions#testing) for suites that exercise a seeded tenant database through the real worker and gateway. For an existing feature on a local stack, use the [platform quickstart](https://github.com/constructive-io/constructive-db#run-the-whole-system) and [hot-reload guide](https://github.com/constructive-io/constructive-db/blob/main/compute/docs/hot-reload-testing.md).

## Build and deploy

Use constructive-db's [feature image publishing workflow](https://github.com/constructive-io/constructive-db/blob/main/.github/workflows/publish-images.yml) for features in that repository. See the [function deployment guide](https://github.com/constructive-io/constructive-db/blob/main/compute/docs/getting-started.md#function-deployments) for how the platform reconciles a deployment into a Knative service, and the [feature routing guide](https://github.com/constructive-io/constructive-db/tree/main/functions#get-a-route-without-inventing-one) for binding a routed method to an existing hostname.
