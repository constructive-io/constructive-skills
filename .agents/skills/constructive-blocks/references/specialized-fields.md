# Specialized Form Fields & Domain Components

Every field below is available both as a `UIDocument` node in `@constructive-io/blocks-ui` (`defaultBlockRegistry`) and as a direct React subpath import from `@constructive-io/ui/*`. Form fields ship with no demo `defaultValue`s — put examples in `placeholder`.

## Developer & infrastructure fields (`@constructive-io/ui/developer-fields`)

| `UIDocument` node | Block (`@constructive-io/blocks-ui`) | React component | Purpose |
| --- | --- | --- | --- |
| `CronScheduleField` | `CronScheduleFieldBlock` | `CronScheduleField` (+ `describeCronExpression`) | Visual & raw cron expression builder with human-readable summary. |
| `EnvVarsField` | `EnvVarsFieldBlock` | `EnvVarsField` | Key/value environment variable editor with masked/secret rows and `.env` paste. |
| `JsonSchemaField` | `JsonSchemaFieldBlock` | `JsonSchemaField` (+ `JSON_SCHEMA_PROPERTY_TYPES`) | Interactive JSON Schema property designer. |
| `WebhookField` | `WebhookFieldBlock` | `WebhookField` (+ `WEBHOOK_HTTP_METHODS`) | Endpoint URL, HTTP method, headers, and signing secret configuration. |
| `BranchPickerField` | `BranchPickerFieldBlock` | `BranchPickerField` | Git branch / ref selector. |
| `SecretRefField` | `SecretRefFieldBlock` | `SecretRefField` | Reference selector for stored secrets without exposing plaintext. |
| `RetryPolicyField` | `RetryPolicyFieldBlock` | `RetryPolicyField` (+ `RETRY_STRATEGIES`, `computeRetryDelays`) | Backoff strategy, max attempts, and delay schedule editor. |
| `ReleaseRolloutField` | `ReleaseRolloutFieldBlock` | `ReleaseRolloutField` (+ `ROLLOUT_STRATEGIES`) | Staged / canary / percentage rollout configuration. |

## Spatial & 3D input fields (`@constructive-io/ui/spatial-inputs`)

For interactive PostGIS map/GeoJSON picking, use `@constructive-forms/postgis` (`references/form-packs-and-theming.md`). Core lightweight spatial/3D controls live in `@constructive-io/ui/spatial-inputs`:

| `UIDocument` node | Block | React component | Purpose |
| --- | --- | --- | --- |
| `FloorPlanField` | `FloorPlanFieldBlock` | `FloorPlanField` | Interactive 2D floor-plan zone editor. |
| `RouteField` | `RouteFieldBlock` | `RouteField` | Ordered waypoint / route path editor. |
| `Rotation3DField` | `Rotation3DFieldBlock` | `Rotation3DField` | 3-axis pitch/yaw/roll orientation control. |
| `LightDirectionField` | `LightDirectionFieldBlock` | `LightDirectionField` | Directional light azimuth/elevation hemisphere control. |
| `AnchorPointField` | `AnchorPointFieldBlock` | `AnchorPointField` (+ `ANCHOR_POINTS`) | 9-point alignment / anchor selector. |
| `Dimensions3DField` | `Dimensions3DFieldBlock` | `Dimensions3DField` | Width / height / depth numeric triple with unit support. |
| `CameraAngleField` | `CameraAngleFieldBlock` | `CameraAngleField` | Camera FOV / angle / elevation control. |
| `ElevationProfileField` | `ElevationProfileFieldBlock` | `ElevationProfileField` (+ `interpolateElevation`, `samplesToLineStringZ`) | Elevation sample profile editor with LineStringZ export. |

## Logic, scheduling & structured fields

| `UIDocument` node | Block (`@constructive-io/blocks-ui`) | React import | Purpose |
| --- | --- | --- | --- |
| `ConditionBuilder` | `ConditionBuilderBlock` | `ConditionBuilder` (`@constructive-io/ui/condition-builder`) | Visual AND/OR rule group builder (outputs shapes accepted directly by `blocks-schema` rules). |
| `FormulaField` | `FormulaFieldBlock` | `FormulaField`, `evaluateFormulaTokens` (`@constructive-io/ui/formula-field`) | Tokenized expression/formula editor. |
| `FieldMapping` | `FieldMappingBlock` | `FieldMapping` (`@constructive-io/ui/field-mapping`) | Source-to-target column/field mapper. |
| `PermissionsMatrix` | `PermissionsMatrixBlock` | `PermissionsMatrix` (`@constructive-io/ui/permissions-matrix`) | Role/resource capability checkbox matrix. |
| `KeyValuePairs` | `KeyValuePairsBlock` | `KeyValuePairs` (`@constructive-io/ui/key-value-pairs`) | Arbitrary key/value metadata editor. |
| `RecordTree` | `RecordTreeBlock` | `RecordTree` (`@constructive-io/ui/record-tree`) | Expandable hierarchical tree view/selector. |
| `WeeklySchedule` | `WeeklyScheduleBlock` | `WeeklySchedule` (`@constructive-io/ui/weekly-schedule`) | Day-of-week operating hours / intervals editor. |
| `TimeZoneOverlap` | `TimeZoneOverlapBlock` | `TimeZoneOverlap`, `computeTimeZoneOverlap` (`@constructive-io/ui/time-zone-overlap`) | Multi-timezone working-hours overlap visualizer. |
| `AvailabilitySlots` | `AvailabilitySlotsBlock` | `AvailabilitySlots` (`@constructive-io/ui/availability-slots`) | Selectable time-slot availability grid. |
| `DurationPicker` | `DurationPickerBlock` | `DurationPicker` (`@constructive-io/ui/duration-picker`) | Structured duration input (days/hours/minutes/seconds). |

## Auth & security fields (`@constructive-io/ui/auth-security`, `./mfa-code-form`)

| `UIDocument` node | Block (`@constructive-io/blocks-ui`) | React component | Purpose |
| --- | --- | --- | --- |
| `AuthGate` | `AuthGateBlock` | `AuthGate` | Container gating children on authenticated session state. |
| `SignInPrompt` | `SignInPromptBlock` | `SignInPrompt` (+ `buildLoginHref`) | Inline sign-in prompt container. |
| `StepUpGate` | `StepUpGateBlock` | `StepUpGate` | Container requiring recent step-up authentication (`GuardStepUp`). |
| `OtpInput` | `OtpInputBlock` | `OtpInput` | One-time verification code input. |
| `MagicLinkCard` | `MagicLinkCardBlock` | `MagicLinkCard` | Passwordless magic-link request/confirmation block. |
| `TotpSetupCard` | `TotpSetupCardBlock` | `TotpSetupCard` | TOTP authenticator QR/secret enrollment card. |
| `ContactVerification` | `ContactVerificationBlock` | `ContactVerification` | Email/phone verification code flow. |
| `BotChallenge` | `BotChallengeBlock` | `BotChallengeField` | Provider-agnostic bot challenge field. |
| `TurnstileField` | `TurnstileFieldBlock` | `TurnstileField` | Turnstile challenge widget. |
| `AccessControlField` | `AccessControlFieldBlock` | `AccessControlField` | Role / visibility / access-level selector. |
| `ApiKeyField` | `ApiKeyFieldBlock` | `ApiKeyField` (+ `maskApiKey`) | Masked API key display/copy/rotate field. |
| *(direct React)* | — | `MfaCodeForm` (`@constructive-io/ui/mfa-code-form`) | Complete MFA challenge form. |

## i18n & translated fields (`./form-locale`, `./locale-switcher`, `./translations-field`)

| `UIDocument` node | Block | React import | Purpose |
| --- | --- | --- | --- |
| `FormLocaleProvider` | `FormLocaleProviderBlock` | `FormLocaleProvider`, `useFormLocale`, `COMMON_LOCALES` (`@constructive-io/ui/form-locale`) | Form-wide active locale, `locales`, `defaultLocale`, `fallbackLocale`, `fallbackChain` (mirrors `app_settings_i18n`). |
| `LocaleSwitcher` | `LocaleSwitcherBlock` | `LocaleSwitcher` (`@constructive-io/ui/locale-switcher`) | Language bar (`variant`: `"tabs"` \| `"dropdown"` \| `"pills"`), optional `allowAdd` / `availableLocales`. |
| `TranslationsField` | `TranslationsFieldBlock` | `TranslationsField`, `translationsFromRows`, `translationsToRows` (`@constructive-io/ui/translations-field`) | Wraps one child field (`Input`, `Textarea`, `MarkdownEditor`, `SlugField`) to edit per-locale text. Supports `storage: "inline"` (JSONB locale map) and `storage: "table"` (`DataI18n` sibling rows via `translationsName`, `column`, `localeKey`). |

## Contact, composite, media & decorative fields

- **Contact & geo (`@constructive-io/ui/contact-fields`)**: `FullNameField` (`FullNameField`), `CountryPickerField` (`CountryPickerField`), `StatePickerField` (`StatePickerField`), `PhoneNumberField` (`PhoneNumberField`, E.164 via `buildE164`), `AddressField` (`AddressField`), `SplitDateField` (`SplitDateField`), `VatIdField` (`VatIdField`), plus `CountryFlagBadge`, `FlagRendererProvider`, `GeoListsProvider`.
- **Input variants (`@constructive-io/ui/form-field-variants`)**: `MaskedInputField` (`MaskedInput`), `CreditCardInputField` (`CreditCardInput`), `PasswordStrengthField` (`PasswordStrengthInput`), `NumericRangeField` (`NumberRangeInput`), `MultiSelectField` (`MultiSelect`), `DeliveryMethodField` (`DeliveryMethod`), `ConsentCheckboxField` (`ConsentCheckbox`), plus `EmailInputField`, `UrlInputField`, `SearchInputField`, `AutoGrowTextareaField`, `FormattedNumberField`, `NumberStepperField`, `TriStateCheckbox`.
- **Core form controls (`@constructive-io/ui/form-fields`)**: `TextFieldInput` (`Input`), `QuantityInput`, `CurrencyInput`, `ProgressSlider` (`SliderInput`), `DateFieldInput`, `TimeFieldInput`, `DateRangeFieldInput`, `StatusSelect` (`Select` with per-option `tone` status-dot pills), `RatingInput`, `SegmentedControl`, `RichTextFieldInput` (`RichTextEditor`), `AttachmentDropzone` (`FileUpload`), `CompactImageUpload` (`ImageUpload`), `JsonFieldInput` (`JsonEditor`), `LocationFieldInput` (`LocationInput`).
- **Specialized single-purpose fields**:
  - `RangeSlider` (`@constructive-io/ui/range-slider`)
  - `SignaturePad` (`@constructive-io/ui/signature-pad`)
  - `SlugField` (`@constructive-io/ui/slug-field`)
  - `MatrixField` (`@constructive-io/ui/matrix-field`)
  - `DrawField` (`@constructive-io/ui/draw-field`)
  - `VideoUploadField` (`@constructive-io/ui/video-upload-field`)
  - `AudioUploadField` (`@constructive-io/ui/audio-upload-field`)
  - `TokenAmountField` & `SwapPairField` (`@constructive-io/ui/token-amount-field`)
  - `InlineSubmitField` (`@constructive-io/ui/inline-submit-field`)
  - `SliderInputField` (`@constructive-io/ui/slider-input-field`)
  - `CodeEditor` (`@constructive-io/ui/code-editor`), `JsonInput` (`@constructive-io/ui/json-input`), `PhoneInput` (`@constructive-io/ui/phone-input`), `InputOTP` (`@constructive-io/ui/input-otp`)
- **Decorative blocks (`@constructive-io/ui/decorative-blocks`)**: `FormTitle`, `StaticText`, `StaticImage`, `StaticVideo`, `FormDivider`, `FormSpacer` (unbound layout/content nodes — never generate table columns).

## Workspace, schema builder & command palette

- **`@constructive-io/ui/stack`**: `CardStack` and `STANDARD_CARD_WIDTH` (workspace hosts use `layoutMode="side-by-side"`, `defaultPeekOffset={48}`, `peekDepth={3}`).
- **`@constructive-io/ui/workspace-kit`**: shared workspace shell, sidebar rail/drawer, view frames, filter pills, `Panel`, `TableSurface`, and pan-and-zoom canvas.
- **`@constructive-io/ui/settings-cards`**: `SettingsMenuCard`, `PublishSettingsCard`, `SiteProfileCard`, `UsersSettingsCard`, `PasswordSettingsCard`, `SiteDefaultsCard`, `IntegrationsCatalogCard`, `IntegrationConfigCard`, `GoogleFontsIntegrationCard`.
- **`@constructive-io/ui/org-chart`**: interactive organization chart canvas.
- **`@constructive-io/schema-builder`**: visual database schema builder (`SchemaBuilder`, `SchemaBuilderProvider`, `defineSchemaBuilderAdapter`; subpaths `./core`, `./fields`, `./relationships`, `./indexes`, `./policies`, `./tables`, `./visualizer`, `./connected`, `./testing`, `./styles.css`).
- **`@constructive-io/command-palette`**: headless command registry (`createCommandRegistry`, `usePageCommands`, `useGlobalShortcuts`, `multiStepCommand`, `useMultiStepExecution`, `useBackgroundTasks`).
