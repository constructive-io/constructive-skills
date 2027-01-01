# Cross-Field Rules Engine & Reactive Dynamics

`blocks-schema` ships a pure, deterministic JSON AST for conditional predicates, derived values, dynamic options, resets, and cross-field validation. There is zero `eval` and zero React dependency, so the exact same rules evaluate on client and server. `blocks-renderer` runs them reactively during rendering, editing, validation, and submission.

All symbols are exported from `blocks-schema` (and `blocks-schema/rules`).

## Per-node predicates

Any node — field widgets, `Row`, `Section`, `Tab`, `FormStep`, `Form`, or `Button` — accepts declarative predicates on `props`:

| Prop | Behavior |
| --- | --- |
| `visibleWhen` | Hides the node (and its subtree, for containers) when `false`. Hidden subtrees are skipped during validation. |
| `disabledWhen` | Disables the control or action when `true`. |
| `readOnlyWhen` | Locks the field to read-only when `true`. |
| `requiredWhen` | Marks the field required and enforces it on submit when `true`. |
| `omitWhenHidden` | When `true`, strips the field from submitted payloads while it (or any ancestor) is hidden. |

## Condition AST

Compose boolean trees with `all` (AND), `any` (OR), and `not` (NOT). `blocks-schema` also accepts `ConditionBuilder`'s `{ combinator: 'AND' | 'OR', rules }` group shape directly (normalize explicitly with `fromConditionGroup`).

Leaf `FieldCondition` nodes compare a dotted `field` path against a literal `value` or another field via `{ "fieldRef": "otherField" }`:

- **Operators (`RULE_OPERATORS`)**: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `in`, `notIn`, `contains`, `startsWith`, `endsWith`, `isEmpty`, `isNotEmpty`, `matches`.
- Ordering operators (`gt`, `gte`, `lt`, `lte`) work on numbers, ISO dates, and strings.
- `matches` enforces a ReDoS guard (`isSafeRegexPattern`).

```json
{
  "all": [
    { "field": "billingType", "operator": "eq", "value": "company" },
    { "field": "country", "operator": "in", "value": ["DE", "FR", "NL"] }
  ]
}
```

## Reactive dynamics

### Computed values (`computed`)

Declarative expressions evaluated in topological order on initial render and on every edit:

- Arithmetic: `add`, `sub`, `mul`, `div`, `round` (`decimals`)
- Strings: `concat`, `slugify`, `lower`, `upper`
- Control: `if`, `coalesce`

```json
{
  "type": "NumberInput",
  "key": "total",
  "props": {
    "name": "total",
    "label": "Total",
    "readOnly": true,
    "computed": {
      "op": "round",
      "decimals": 2,
      "value": { "op": "mul", "args": [{ "fieldRef": "quantity" }, { "fieldRef": "unitPrice" }] }
    }
  },
  "children": []
}
```

### Dependent resets (`dependsOn` / `resetWhen`)

Automatically clear or reset downstream fields when upstream fields change (for example, changing `country` resets `state`). Reactive propagation is cycle-safe; call `detectRuleCycles(root)` during authoring or validation to surface dependency cycles.

### Dynamic choice options (`optionsWhen`)

Swap (`options`) or filter (`allowValues`, `excludeValues`) choice options dynamically based on other field values. Evaluated via `resolveDynamicOptions`.

### Cross-field validation (`validateWhen` / `rules`)

Attach `CrossFieldValidationRule` entries with a custom `message`, using either `when` (an invariant that must hold) or `invalidWhen` (an error trigger).

```json
{
  "type": "DatePicker",
  "key": "endDate",
  "props": {
    "name": "endDate",
    "label": "End Date",
    "rules": [
      {
        "when": { "field": "endDate", "operator": "gte", "value": { "fieldRef": "startDate" } },
        "message": "End date must be on or after start date."
      }
    ]
  },
  "children": []
}
```

## Runtime API (`blocks-schema`)

| Function | Purpose |
| --- | --- |
| `evaluateCondition(condition, values, fallbackScope?)` | Evaluate a `RuleCondition` against current values. |
| `evaluateComputed(expression, values, fallbackScope?)` | Evaluate a `ComputedExpression`. |
| `resolveNodeRuleProps(node, values, baseProps?, fallbackScope?)` | Compute effective `visible`, `disabled`, `readOnly`, `required`, and `options` for a node. |
| `isNodeVisible(node, values, baseProps?, fallbackScope?)` | Check visibility of one node. |
| `collectVisibleFieldNames(root, values, fallbackScope?, fieldRegistry?)` | Collect field names visible under current values. |
| `computeInitialValues(root, baseValues, fallbackScope?, fieldRegistry?)` | Run initial `computed` pass on mount. |
| `applyReactiveRules(root, previousValues, changedField, nextValue, options?)` | Propagate `resetWhen`, `dependsOn`, and `computed` after a single field change. |
| `applyReactiveChanges(root, previousValues, changes, options?)` | Propagate reactive rules across a batch of field changes. |
| `validateNodeRules(node, values, fallbackScope?)` | Validate one node's cross-field rules. |
| `validateDocumentValues(root, values, fallbackScope?, fieldRegistry?)` | Validate all visible fields and cross-field rules in a document. |
| `buildSubmissionValues(root, values, options?)` | Produce the final payload, honoring `omitWhenHidden`. |
| `detectRuleCycles(root)` | Return any cycles among `computed` / `dependsOn` rules. |
| `collectConditionDependencies(condition)` / `collectExpressionDependencies(expr)` | Inspect referenced field paths. |
