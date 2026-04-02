# STIT Monorepo Template

Nx + AWS SAM monorepo template for serverless projects with AI-friendly context structure.

## Structure

```
stit-monorepo/
├── contexts/          # AI context docs (architecture, project, guidelines, glossary)
├── services/          # SAM services (nested stacks) — generated via Nx
├── libs/shared/       # Shared Lambda utilities (response, errors, CORS)
├── tools/generators/  # Custom Nx generator for scaffolding services
├── template.yaml      # SAM root template (nested stacks)
├── samconfig.toml     # SAM deploy profiles (dev/prod)
├── nx.json            # Nx workspace config
└── frontend/          # Optional frontend (scaffolded on demand)
```

## Quick Start

```bash
pnpm install
pnpm generate:service --resource=my-resource --action=list
pnpm build:all
pnpm sam:deploy:dev
```

## Commands

| Command                                             | Description                       |
| --------------------------------------------------- | --------------------------------- |
| `pnpm generate:service --resource=<r> --action=<a>` | Scaffold a new SAM microservice   |
| `pnpm generate:lib --name=<name>`                   | Create a new shared library       |
| `pnpm build:all`                                    | Build all projects                |
| `pnpm affected:build`                               | Build only changed projects       |
| `pnpm affected:test`                                | Test only changed projects        |
| `pnpm affected:lint`                                | Lint only changed projects        |
| `pnpm sam:build`                                    | SAM build (all stacks)            |
| `pnpm sam:deploy:dev`                               | Deploy to dev environment         |
| `pnpm sam:deploy:prod`                              | Deploy to production              |
| `pnpm sam:sync`                                     | Live sync with `sam sync --watch` |
| `pnpm graph`                                        | Open Nx project graph             |

## How It Works

- **Nx** — task orchestration, caching, affected commands, module boundaries
- **AWS SAM** — nested stacks, one child template per service
- **esbuild** — bundles shared code into each Lambda (tree-shaken)
- **Module boundaries** — services can only import from `libs/`, not from each other

## Adding Handlers

Each service starts with a single handler. To add more:

1. Create `services/<name>/src/handlers/<new-handler>/index.ts`
2. Add the entry point to `project.json` → `additionalEntryPoints`
3. Add the Lambda function to `services/<name>/template.yaml`

## AI Context

The `contexts/` folder contains project documentation for AI agents:

- `architecture.md` — architectural decisions, patterns, trade-offs
- `project.md` — project overview, scope, status
- `guidelines.md` — coding conventions, git workflow, deploy process
- `glossary.md` — domain terms, technical terms, acronyms

AI agents should read these files before making any changes.
