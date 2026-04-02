# STIT Monorepo Template — Features & Functionalities

## Overview

Nx + AWS SAM monorepo template for building serverless microservices on AWS. Each microservice is a single Lambda function responsible for one action (list, get, create, update, delete). Shared code is bundled into each Lambda via esbuild. AI agents can read the `contexts/` folder to understand any project built with this template.

## Architecture

```
                    ┌─────────────────────────┐
                    │   template.yaml (root)   │
                    │   - DynamoDB tables       │
                    │   - Nested stacks refs    │
                    └────────┬────────────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
   ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
   │ product-list │   │ product-get │   │ product-... │
   │ GET /product │   │ GET /p/{id} │   │             │
   │ Scan         │   │ GetItem     │   │             │
   └──────┬──────┘   └──────┬──────┘   └──────┬──────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   libs/shared    │
                    │   (esbuild)      │
                    └─────────────────┘
```

Each service is a nested CloudFormation stack with its own Lambda, API Gateway route, and least-privilege IAM policy. The shared library is bundled (not deployed as a Layer) — esbuild tree-shakes it into each Lambda at build time.

## Project Structure

```
stit-monorepo/
├── contexts/                  # AI context docs
│   ├── architecture.md        # Architectural decisions and trade-offs
│   ├── project.md             # Project overview, scope, status
│   ├── guidelines.md          # Coding conventions, git workflow
│   └── glossary.md            # Domain and technical terms
├── services/                  # Microservices (one Lambda = one action)
│   └── product-list/
│       ├── src/
│       │   ├── index.ts       # Lambda handler
│       │   └── index.spec.ts  # Unit test
│       ├── template.yaml      # SAM child template
│       ├── project.json       # Nx config (build/test/deploy)
│       ├── package.json       # Package identity
│       ├── tsconfig.json      # TypeScript config
│       └── tsconfig.lib.json  # TypeScript build config
├── libs/shared/               # Shared Lambda utilities
│   └── src/
│       ├── response.ts        # success(), error(), options()
│       ├── errors.ts          # AppError, handleError()
│       ├── logger.ts          # Powertools structured logger
│       ├── dynamo.ts          # DynamoDB DocumentClient
│       ├── testing.ts         # mockApiEvent(), mockContext()
│       └── index.ts           # Barrel export
├── tools/
│   ├── generators/
│   │   ├── service/           # Service generator
│   │   └── lib/               # Library generator
│   └── scripts/
│       └── check-secrets.sh   # Pre-commit secret scanner
├── frontend/                  # Optional frontend (placeholder)
├── template.yaml              # SAM root (nested stacks + shared resources)
├── samconfig.toml             # Deploy profiles (dev/prod)
├── nx.json                    # Nx workspace config
├── tsconfig.base.json         # Root TypeScript config with path aliases
├── eslint.config.mjs          # ESLint + module boundary rules
├── vitest.config.ts           # Test runner config
├── commitlint.config.mjs      # Conventional Commits config
├── .prettierrc                # Code formatting rules
├── .editorconfig              # Editor formatting rules
├── .husky/                    # Git hooks (pre-commit, commit-msg)
├── .kiro/rules/project.md     # AI agent rules
└── README.md                  # Quick start and commands
```

## Generators

### Service Generator

Scaffolds a single-action microservice. Asks for the resource and action, then generates action-specific code.

```bash
pnpm generate:service --resource=user --action=list
```

**Prompts:**

- `resource` — the entity (user, order, product)
- `action` — one of: `list`, `get`, `create`, `update`, `delete`, `custom`

**What it generates:**

| Action | HTTP Method | API Path           | Handler behavior                                     |
| ------ | ----------- | ------------------ | ---------------------------------------------------- |
| list   | GET         | `/{resource}`      | Returns array from DynamoDB Scan                     |
| get    | GET         | `/{resource}/{id}` | Validates id, returns item or 404                    |
| create | POST        | `/{resource}`      | Validates body, generates UUID, PutItem, returns 201 |
| update | PUT         | `/{resource}/{id}` | Validates id + body, UpdateItem                      |
| delete | DELETE      | `/{resource}/{id}` | Validates id, DeleteItem                             |
| custom | GET         | `/{resource}`      | Generic handler stub                                 |

**Files created:**

- `services/{resource}-{action}/src/index.ts` — handler with `@stit/shared` imports
- `services/{resource}-{action}/src/index.spec.ts` — unit test with mocked DynamoDB
- `services/{resource}-{action}/template.yaml` — SAM template with correct method, path, IAM
- `services/{resource}-{action}/project.json` — Nx build/test/deploy targets
- `services/{resource}-{action}/package.json` — package identity
- `services/{resource}-{action}/tsconfig.json` + `tsconfig.lib.json`
- Updates root `template.yaml` — adds nested stack entry

### Library Generator

Creates a new shared library with automatic path alias registration.

```bash
pnpm generate:lib --name=auth
```

**Files created:**

- `libs/{name}/src/index.ts` — barrel export
- `libs/{name}/project.json` — Nx config with esbuild build + vitest test
- `libs/{name}/package.json`, `tsconfig.json`, `tsconfig.lib.json`
- Updates `tsconfig.base.json` — registers `@stit/{name}` path alias

After generation, any service can `import { ... } from '@stit/auth'`.

## Shared Library (`@stit/shared`)

Every service imports from `@stit/shared`. esbuild bundles only what's used (tree-shaking).

### Response Helpers

```typescript
import { success, error, options } from '@stit/shared';

success({ id: '1' }); // → 200, JSON body, CORS headers
success({ id: '1' }, 201); // → 201
error('Not found', 404); // → 404, { error: "Not found" }
error('fail'); // → 500
options(); // → 200, empty body, CORS headers (preflight)
```

### Error Handling

```typescript
import { AppError, handleError } from '@stit/shared';

throw new AppError('Missing id', 400); // → 400 response via handleError
throw new Error('unexpected'); // → 500 response, logged as error
```

`handleError()` catches both `AppError` (known errors → 4xx) and unknown errors (→ 500), and logs them via Powertools.

### Structured Logger (AWS Lambda Powertools)

```typescript
import { logger } from '@stit/shared';

logger.info('processing request', { id, method: event.httpMethod });
logger.warn('validation failed', { field: 'name' });
logger.error('unhandled error', error);
```

Outputs structured JSON to CloudWatch. Reads `SERVICE_NAME` and `LOG_LEVEL` from environment variables.

### DynamoDB Client

```typescript
import { docClient } from '@stit/shared';
import { GetCommand } from '@aws-sdk/lib-dynamodb';

const { Item } = await docClient.send(new GetCommand({ TableName, Key: { id } }));
```

Pre-configured `DynamoDBDocumentClient` — marshalls/unmarshalls automatically.

### Test Utilities

```typescript
import { mockApiEvent, mockContext } from '@stit/shared';

const event = mockApiEvent({ httpMethod: 'POST', body: JSON.stringify({ name: 'test' }) });
const event = mockApiEvent({ pathParameters: { id: '123' } });
const ctx = mockContext();
```

## SAM / CloudFormation

### Nested Stacks

The root `template.yaml` defines shared resources (DynamoDB tables) and references each service as a nested stack via `AWS::Serverless::Application`. Each service gets `Environment`, `ProjectName`, and `TableName` as parameters.

This pattern is recommended by the AWS Well-Architected Serverless Lens for:

- Independent resource management per service
- Staying under CloudFormation's 500-resource limit
- Faster deploys with `sam sync --watch` (only changed stacks update)

### IAM — Least Privilege

Each service's SAM template includes an inline IAM policy with only the DynamoDB action it needs:

- `product-list` → `dynamodb:Scan`
- `product-get` → `dynamodb:GetItem`
- `product-create` → `dynamodb:PutItem`
- `product-update` → `dynamodb:UpdateItem`
- `product-delete` → `dynamodb:DeleteItem`

### Deploy Profiles

`samconfig.toml` defines two environments:

- `dev` — auto-confirms changesets, deploys to `stit-monorepo-dev`
- `prod` — requires changeset confirmation, deploys to `stit-monorepo-prod`

## Nx Features

### Affected Commands

Only build/test/lint what changed since the last commit:

```bash
pnpm affected:build    # build only changed services
pnpm affected:test     # test only changed services
pnpm affected:lint     # lint only changed services
```

Uses git diff to determine what's affected. If `libs/shared` changes, all services that depend on it are rebuilt.

### Task Caching

Nx caches build, test, and lint results. If nothing changed, the task is instant (reads from cache). Cache is invalidated when source files or `contexts/` docs change.

### Module Boundaries

ESLint rule `@nx/enforce-module-boundaries` enforces:

- `scope:service` → can only import from `scope:shared`
- `scope:shared` → can only import from `scope:shared`
- `scope:frontend` → can import from `scope:shared` and `scope:frontend`

Services **cannot** import from other services. This is enforced at lint time.

### Project Graph

```bash
pnpm graph
```

Opens a visual dependency graph showing all projects and their relationships.

## Quality Gates

### Conventional Commits (commitlint)

Every commit message must follow the format:

```
feat: add user authentication
fix: correct CORS headers
refactor: extract validation logic
docs: update architecture context
chore: upgrade dependencies
```

Non-conforming messages are rejected by the `commit-msg` hook.

### Code Formatting (Prettier + lint-staged)

On every commit, staged files are automatically formatted:

- `.ts`, `.js` → Prettier + ESLint fix
- `.json`, `.md`, `.yaml` → Prettier

Config: single quotes, trailing commas, 100 char width, 2-space indent.

### Secret Scanning

The `pre-commit` hook scans staged files for:

- AWS access keys (`AKIA...`)
- Private keys (`-----BEGIN.*PRIVATE KEY-----`)
- GitHub tokens (`ghp_...`)
- Slack tokens (`xox...`)
- OpenAI keys (`sk-...`)

Commits containing secrets are blocked.

## AI Context Structure

The `contexts/` folder provides project documentation for AI agents (Kiro, Claude, Copilot). Each file is a scaffold — fill it in when starting a new project.

| File              | Purpose                                                    |
| ----------------- | ---------------------------------------------------------- |
| `architecture.md` | Architectural decisions, patterns, trade-offs              |
| `project.md`      | Project overview, objective, scope, stakeholders, status   |
| `guidelines.md`   | Coding conventions, git workflow, security, deploy process |
| `glossary.md`     | Domain terms, technical terms, acronyms                    |

Changes to `contexts/` invalidate Nx cache for all projects (configured via `namedInputs.sharedGlobals`).

The `.kiro/rules/project.md` file contains rules that AI agents follow when working in this repo.

## Commands Reference

| Command                                             | Description                       |
| --------------------------------------------------- | --------------------------------- |
| `pnpm generate:service --resource=<r> --action=<a>` | Scaffold a new microservice       |
| `pnpm generate:lib --name=<name>`                   | Create a new shared library       |
| `pnpm build:all`                                    | Build all projects                |
| `pnpm test:all`                                     | Test all projects                 |
| `pnpm lint:all`                                     | Lint all projects                 |
| `pnpm affected:build`                               | Build only changed projects       |
| `pnpm affected:test`                                | Test only changed projects        |
| `pnpm affected:lint`                                | Lint only changed projects        |
| `pnpm sam:build`                                    | SAM build (all stacks)            |
| `pnpm sam:deploy:dev`                               | Deploy to dev                     |
| `pnpm sam:deploy:prod`                              | Deploy to production              |
| `pnpm sam:sync`                                     | Live sync with `sam sync --watch` |
| `pnpm sam:validate`                                 | Validate SAM templates            |
| `pnpm graph`                                        | Open Nx project graph             |

## Tech Stack

| Tool       | Version | Purpose                                              |
| ---------- | ------- | ---------------------------------------------------- |
| Nx         | 22.6    | Monorepo orchestration, caching, affected commands   |
| AWS SAM    | —       | Serverless deployment (nested stacks)                |
| esbuild    | 0.27    | Bundling Lambda functions (tree-shaking shared code) |
| TypeScript | 6.0     | Type safety                                          |
| Vitest     | 4.1     | Unit testing                                         |
| Powertools | 2.32    | Structured logging                                   |
| DynamoDB   | —       | NoSQL database (via `@aws-sdk/lib-dynamodb`)         |
| Husky      | 9.1     | Git hooks                                            |
| commitlint | 20.5    | Conventional Commits enforcement                     |
| Prettier   | 3.8     | Code formatting                                      |
| ESLint     | 10.1    | Linting + module boundary enforcement                |
| pnpm       | 10.28   | Package manager (workspaces)                         |
