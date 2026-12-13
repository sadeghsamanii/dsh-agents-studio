# dsh-agents-studio

**English** | [Persian](README.fa.md)

Create and manage custom DSH agents — instructions, model, temperature, tools, skills and MCP — and pick an agent per conversation from the composer.

Every agent is a real DSH preset registered at runtime with `ctx.agentPresets.register()`, so it works with the native preset surfaces: the preset badge on a new session, the preset settings, subagents and reports.

## Features

| Feature | What it does |
|---|---|
| Agent panel | A dedicated sidebar panel plus main view listing every agent, with duplicate, delete and "make default" |
| Agent picker | A selector in the conversation composer (`conversation.input.left`) next to the model and permission pickers |
| Custom instructions | Stored as a `@deepseek-ai/dsh-persona` row (`config.prefix`) inside the agent's preset composition |
| Provider, model, reasoning effort | Applied with `agent.model.select({ provider, model, reasoningEffort })` when the agent is selected |
| Temperature and max output tokens | A `dsh-agents-studio/policy` row inside the preset, driven by the official `agent/request` waterfall |
| Permission preset | Applied with `permissionPresets.set(session, preset)` |
| Skill subset | A per-agent skill root (symlinks to the selected skills) plus `skill-filesystem` with `includeDefaultRoots: false` |
| MCP filtering | The same policy row uses `tools.guard` to reject calls and `tools.restrict` to hide tools, matched on the full name `mcp__<server>__<tool>` |
| Team-lead role | Optionally adds the `subagent`, `subagent_fork`, `workflow` and team tools to the composition |
| Default orchestrator | On first run a `leader` agent ("Orchestra leader") is created, registered as the profile's default preset (`selectedDefault: studio-leader`), and instructed to split work across subagents and the team |

## Requirements

| | |
|---|---|
| **DSH** | `0.2.x` — `engines.dsh` is `>=0.2.0 <0.3.0` (built and tested against `0.2.2-rc.5`) |
| **Node.js** | 18 or newer (whatever your DSH install already uses) |
| **npm packages** | none — the plugin ships zero dependencies |
| **Build step** | none — `lib/` is committed |
| **External service** | none |
| **Optional** | skills and MCP servers to attach to an agent |

## Install

### Scripted (recommended)

From the repository root:

```bash
./install.sh --only dsh-agents-studio
```

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Only dsh-agents-studio
```

Both installers accept the same options:

| `install.sh` | `install.ps1` | Meaning |
|---|---|---|
| `--list` | `-List` | list the bundled plugins and exit |
| `--dry-run` | `-DryRun` | print what would change, change nothing |
| `--only a,b` | `-Only a,b` | install only the named plugin folders |
| `--profile web` | `-Profile web` | target profile (default: `web`, then `desktop`, then the first one found) |
| `--data ~/.dsh` | `-Data <path>` | DSH data directory |

The data directory is auto-detected as `$DSH_HOME` → `$DSH_DATA` → `~/.dsh` → `/home/dsh/.dsh`; on Windows `%USERPROFILE%\.dsh` → `%APPDATA%\dsh`.

Omit `--only` / `-Only` to install all seven plugins. Re-running is safe: a plugin that is already registered is left alone.

For each plugin the installer:

1. copies `packages/<folder>/` to `<dsh>/plugins/<folder>/`
2. links `<dsh>/profiles/<profile>/node_modules/<package-name>` to that folder (a symlink; on Windows it falls back to a junction, then to a plain copy)
3. inserts one block into `<dsh>/profiles/<profile>/cordis.patch.yml`, immediately **before** the `# reload-marker:` line

```yaml
- insert:
 - id: agents-studio
 name: dsh-agents-studio
```

`<dsh>` is `~/.dsh` on Linux/macOS and `%USERPROFILE%\.dsh` on Windows.

### Manual

1. **Copy** the folder into the DSH data directory:

```bash
cp -a packages/dsh-agents-studio ~/.dsh/plugins/
```

2. **Link** it into the profile so DSH resolves the package by name:

```bash
ln -s ~/.dsh/plugins/dsh-agents-studio ~/.dsh/profiles/web/node_modules/dsh-agents-studio
```

```powershell
New-Item -ItemType SymbolicLink `
 -Path "$env:USERPROFILE\.dsh\profiles\web\node_modules\dsh-agents-studio" `
 -Target "$env:USERPROFILE\.dsh\plugins\dsh-agents-studio"
```

3. **Register** it in `<dsh>/profiles/<profile>/cordis.patch.yml` — add the block shown above **before** the `# reload-marker:` line. The `id` must be unique: a duplicate `id` replaces the earlier block and breaks the configuration.

4. **Restart DSH.** The host half is loaded at startup.

### After installing

Restart DSH once. After that, **UI changes need no restart**: DSH serves plugin client bundles from disk, so a browser refresh is enough.

## Usage

- **Sidebar panel** — Agent management. Lists every agent with duplicate, delete and "make default".
- **Main view** — the editor: instructions, provider/model/reasoning effort, temperature, max tokens, permission preset, skill subset, MCP servers and tools, team-lead role.
- **Composer** — the agent picker sits in the conversation input row next to the model and permission pickers.
- **New session** — the selected agent shows up as the session's preset badge, and the preset settings page lists it like any native preset.

Definitions are stored in:

```
<dsh>/agents-studio/agents.json
```

When an agent uses a subset of skills, its skill root is built at `<dsh>/agents-studio/skills/<agent-id>/` with symlinks to the selected skills.

### HTTP API

All routes live under `/agents-studio/api`:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/state` | agents, registered presets, skills, MCP servers/tools, permission presets, diagnostics |
| `GET` | `/catalog` | model catalog used by the editor |
| `POST` | `/save` | `{ original?, agent }` — create or update |
| `POST` | `/delete` | `{ id }` |
| `POST` | `/duplicate` | `{ id }` |
| `POST` | `/default` | `{ id }` — register as the profile's default preset |
| `POST` | `/apply` | `{ sessionId, agentId }` — apply to a live conversation (preset + model + permission) |
| `POST` | `/refresh` | re-read the store and re-register presets |

## Configuration

| Variable | Meaning |
|---|---|
| `DSH_HOME` | DSH data directory; defaults to `~/.dsh` (`%USERPROFILE%\.dsh` on Windows) |

There is nothing else to configure: the `dsh-agents-studio/policy` row is mounted inside each agent's preset composition automatically, and the plugin also loads in profiles without a web server (CLI/headless) — it simply does not register the HTTP UI routes there.

## Troubleshooting

1. **The panel does not appear.** Check that the `- insert:` block is present in `cordis.patch.yml` with `id: agents-studio` and `name: dsh-agents-studio`, that the symlink exists in `profiles/<profile>/node_modules/`, and that DSH was restarted afterwards.
2. **The picker shows a lock in an existing conversation.** DSH only lets a session's preset change *before* its first turn (`agent-preset/locked`). In a conversation that has already started, the picker still applies **model and permission**; start a new conversation to get the full composition (instructions, skills, MCP).
3. **Temperature has no effect.** Temperature and max tokens can only be set through the `agent/request` waterfall. Provider and model cannot be changed on that path — the engine rejects it — so the plugin only returns `temperature` and `maxTokens`.
4. **An MCP tool is still reachable.** Filtering matches the full tool name `mcp__<server>__<tool>`. `tools.guard` is always applied; `tools.restrict` is refreshed on every request so tools that arrive later from a server are hidden too. Verify the server name and that the server is enabled.
5. **The agent list is empty or broken after a manual edit.** `agents.json` must be valid JSON. Fix it, or delete it and restart to regenerate the defaults.

## Notes and limitations

- **The UI is currently Persian (RTL).** Strings live in `src/client/index.js`.
- A preset is locked once a conversation has started; only model and permission remain changeable there.
- Temperature and max output tokens are the only request parameters the plugin can influence.
- Agent skill roots are symlinks into the real skill directories — deleting a skill outside the panel leaves a dangling link.
- `lib/` is committed. If you edit `src/`, run `node build.mjs` (it writes `lib/index.js`, `lib/policy.js` and `lib/client.js`) and commit the output.

## License

[MIT](../../LICENSE)
