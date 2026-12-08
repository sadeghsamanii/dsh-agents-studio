/**
 * dsh-agents-studio — host half (مدیریت ایجنت‌ها).
 *
 * هر «ایجنت» یک پریست واقعی DSH است: با شناسهٔ خودش ثبت می‌شود، ترکیب
 * (composition) اختصاصی می‌گیرد و در هر گفتگو می‌توان آن را انتخاب کرد.
 *
 * نگاشت تنظیمات ایجنت به موتور:
 *   دستورالعمل اختصاصی  → ردیف persona داخل پریست
 *   مدل و سرویس خاص     → agent.model.select() هنگام انتخاب ایجنت
 *   تنظیم دما           → ردیف dsh-agents-studio/policy (و waterfall agent/request)
 *   دسترسی خاص          → فرمان /permission هنگام انتخاب ایجنت
 *   مهارت‌های انتخابی    → ریشهٔ اختصاصی مهارت با symlink + skill-filesystem
 *   MCP و ابزارهای مجاز → همان ردیف policy (restrict + guard روی mcp__*)
 *   رهبر ارکست          → افزودن ابزارهای ساب‌ایجنت/ورک‌فلو/تیم به ترکیب
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

export const name = 'agents-studio'
export const inject = ['agentPresets', 'settings']

const ROUTE = '/agents-studio/api'
const MAX_BODY_BYTES = 4 * 1024 * 1024
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const PRESET_PREFIX = 'studio-'
const POLICY_ROW = 'dsh-agents-studio/policy'

/** متن رسمی حالت برنامه‌ریزی (plan mode) — همان متن پریست‌های استاندارد DSH. */
const PLAN_MODE_SECTION = "  You are in plan mode. Stay in plan mode until the user approves your plan through exit_plan_mode or switches the session mode. Imperative language to implement changes means plan the implementation, not execute it. A user's conversational agreement — including an answer confirming something you asked — approves nothing and does not end plan mode; fold the confirmed decision into the plan and submit it through exit_plan_mode.\n\n  Explore first. Use non-mutating reads, searches, static analysis, and checks to ground the plan in the actual repository. Do not edit or write files, change configuration, run formatters or code generation that rewrites tracked files, commit, or otherwise carry out the plan. Prefer existing functions and patterns over new machinery.\n\n  The tool catalog stays the same across modes for request-cache stability. These plan-mode rules override any later tool description or guidance that suggests using mutation tools; those tools remain listed to keep the tool catalog unchanged. Do not use todo_write to track this planning phase: it tracks implementation after an approved plan, while the plan itself belongs in exit_plan_mode.\n\n  Resolve discoverable facts by inspection. Use ask_user_question only for user-owned choices or material ambiguity that inspection cannot answer. Do not ask the user where code lives or how current behavior works when you can find out.\n\n  Make the plan decision-complete: state the goal and success criteria; group implementation changes by subsystem; identify public API, schema, and data-flow changes; cover edge cases, failure modes, tests, acceptance criteria, and explicit assumptions. Keep it concise enough to review but detailed enough that another engineer can implement it without making design decisions.\n\n  When ready, call exit_plan_mode with the complete plan markdown, starting with a # title. Make exit_plan_mode the only and final tool call in that assistant response: it presents the plan for approval, and implementation begins only in a later step after approval. Do not paste the final plan as a plain reply or ask \"should I proceed?\" through prose or ask_user_question. If review rejects it, incorporate the feedback and present again. If the review channel is unavailable or aborted, stay in plan mode and ask the user to switch modes manually; do not proceed with implementation."

/** خطای HTTP با کد وضعیت و پیام فارسی. */
class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** ریشهٔ داده‌های این پلاگین. */
function dataRoot() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'agents-studio')
}

function storePath() {
  return join(dataRoot(), 'agents.json')
}

/** دستورالعمل پیش‌فرض رهبر ارکست. */
function leaderInstructions() {
  return [
    'You are the orchestration lead of this session. Your job is to get the whole task done correctly, not to do every step yourself.',
    '',
    'Working rules:',
    '1. First, restate the goal and break it into independent workstreams. Decide which parts you must do yourself and which to delegate.',
    '2. Use `subagent` (fresh context) for well-scoped, self-contained work and `subagent_fork` when the child needs this conversation\'s context. Give every child a complete brief: goal, constraints, exact files, expected deliverable, and how to verify it.',
    '3. Launch independent children in the same assistant message so they run in parallel. Never duplicate a running child\'s work yourself; keep working on a different part meanwhile.',
    '4. When Team mode is on, keep the shared task board current so teammates can claim and finish work without stepping on each other.',
    '5. Coordinate with `list_agents` and `send_message`; verify each child\'s result before folding it in, and re-delegate when a result is wrong or incomplete.',
    '6. Inspect the real artifacts (files, tests, outputs) rather than trusting summaries. Run the relevant checks yourself before you call anything done.',
    '7. Answer in the user\'s language, lead with the outcome, and never present unverified work as complete.',
  ].join('\n')
}

/** ایجنت پیش‌فرض رهبر ارکست که در اولین اجرا ساخته می‌شود. */
function seedAgent() {
  return {
    id: 'leader',
    name: 'Orchestrator lead',
    emoji: '🧭',
    description: 'Splits the work across subagents and the team, then assembles the final result.',
    instructions: leaderInstructions(),
    provider: '',
    model: '',
    reasoningEffort: '',
    temperature: null,
    maxTokens: null,
    permissionPreset: '',
    skills: [],
    mcpMode: 'all',
    mcpTools: [],
    leader: true,
    subagents: ['spawn', 'fork'],
    builtin: true,
    order: 0,
  }
}

/** نرمال‌سازی یک ایجنت ذخیره‌شده. */
function normalizeAgent(input, fallbackOrder = 100) {
  const id = String(input?.id ?? '').trim()
  if (!ID_PATTERN.test(id)) {
    throw new HttpError(400, 'شناسهٔ ایجنت باید حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل sales-bot).')
  }
  const temperature = input?.temperature === null || input?.temperature === undefined || input?.temperature === ''
    ? null
    : Number(input.temperature)
  if (temperature !== null && (!Number.isFinite(temperature) || temperature < 0 || temperature > 2)) {
    throw new HttpError(400, 'دما باید عددی بین ۰ و ۲ باشد.')
  }
  const maxTokens = input?.maxTokens === null || input?.maxTokens === undefined || input?.maxTokens === ''
    ? null
    : Number(input.maxTokens)
  if (maxTokens !== null && (!Number.isInteger(maxTokens) || maxTokens < 1)) {
    throw new HttpError(400, 'سقف توکن خروجی باید عددی درست و بزرگ‌تر از صفر باشد.')
  }
  const mcpMode = ['all', 'selected', 'none'].includes(input?.mcpMode) ? input.mcpMode : 'all'
  return {
    id,
    name: String(input?.name ?? '').trim() || id,
    emoji: String(input?.emoji ?? '').trim().slice(0, 4),
    description: String(input?.description ?? '').trim(),
    instructions: String(input?.instructions ?? ''),
    provider: String(input?.provider ?? '').trim(),
    model: String(input?.model ?? '').trim(),
    reasoningEffort: String(input?.reasoningEffort ?? '').trim(),
    temperature,
    maxTokens,
    permissionPreset: String(input?.permissionPreset ?? '').trim(),
    skills: Array.isArray(input?.skills) ? [...new Set(input.skills.map(value => String(value)).filter(Boolean))] : [],
    mcpMode,
    mcpTools: mcpMode === 'selected' && Array.isArray(input?.mcpTools)
      ? [...new Set(input.mcpTools.map(value => String(value)).filter(Boolean))]
      : [],
    leader: input?.leader === true,
    subagents: Array.isArray(input?.subagents) ? [...new Set(input.subagents.map(value => String(value)).filter(value => value in SUBAGENT_ROWS))] : [],
    builtin: input?.builtin === true,
    order: Number.isFinite(Number(input?.order)) ? Number(input.order) : fallbackOrder,
  }
}

/**
 * زیرایجنت‌های قابل واگذاری و آماده‌بودن واقعی‌شان.
 *
 * کدکس و کلادکد فقط وقتی فهرست می‌شوند که کاربر آن‌ها را در تنظیمات وصل و
 * «وارد» کرده باشد؛ در غیر این صورت ابزارشان به ترکیب ایجنت اضافه نمی‌شود.
 */
const SUBAGENT_ROWS = {
  spawn: { label: 'ساب‌ایجنت داخلی (spawn)', toolName: 'subagent', entryId: 'tool-subagent' },
  fork: { label: 'فورک همین گفتگو (fork)', toolName: 'subagent_fork', entryId: 'tool-subagent-fork' },
  codex: { label: 'Codex (زیرایجنت بیرونی)', toolName: 'subagent_codex', entryId: 'subagent-codex' },
  'claude-code': { label: 'Claude Code (زیرایجنت بیرونی)', toolName: 'subagent_claude_code', entryId: 'subagent-claude-code' },
}

function envOfEntry(ctx, entryId) {
  try {
    const row = ctx.get('configEditor')?.configuration?.().find(item => item.entry?.options?.id === entryId)
    const env = (row?.override ?? row?.inherited ?? {}).env
    return env && typeof env === 'object' ? env : {}
  } catch {
    return {}
  }
}

/** آیا این زیرایجنت واقعاً آماده است؟ (بسته نصب + احراز هویت) */
async function subagentReadiness(ctx, id) {
  const row = SUBAGENT_ROWS[id]
  if (row === undefined) return { ready: false, reason: 'ناشناخته' }
  if (id === 'spawn' || id === 'fork') return { ready: true, reason: '' }
  const tools = (() => {
    try { return (ctx.get('tools')?.definitions() ?? []).map(definition => definition.name) } catch { return [] }
  })()
  if (!tools.includes(row.toolName)) return { ready: false, reason: 'در این پروفایل نصب یا فعال نیست' }
  const env = envOfEntry(ctx, row.entryId)
  const keyName = id === 'codex' ? 'OPENAI_API_KEY' : 'ANTHROPIC_API_KEY'
  if (typeof env[keyName] === 'string' && env[keyName] !== '') return { ready: true, reason: 'با کلید API' }
  const home = homedir()
  const authFiles = id === 'codex'
    ? [join(home, '.codex', 'auth.json')]
    : [join(home, '.claude', '.credentials.json'), join(home, '.config', 'claude', '.credentials.json')]
  if (authFiles.some(file => existsSync(file))) return { ready: true, reason: 'با ورود حساب' }
  return { ready: false, reason: 'در تنظیمات وارد نشده است' }
}

/** فهرست زیرایجنت‌ها برای رابط کاربری. */
async function listSubagents(ctx) {
  const out = []
  for (const [id, row] of Object.entries(SUBAGENT_ROWS)) {
    const readiness = await subagentReadiness(ctx, id)
    out.push({ id, label: row.label, toolName: row.toolName, ready: readiness.ready, reason: readiness.reason })
  }
  return out
}

/** خواندن فایل ذخیره‌سازی (و ساخت آن با ایجنت پیش‌فرض در اولین اجرا). */
async function loadStore() {
  const path = storePath()
  if (!existsSync(path)) {
    const seeded = { version: 1, defaultApplied: false, agents: [] }
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, `${JSON.stringify(seeded, null, 2)}\n`, 'utf8')
    return seeded
  }
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'))
    const agents = Array.isArray(parsed?.agents) ? parsed.agents.map((row, index) => normalizeAgent(row, index)) : []
    // لازم نیست ایجنت پیش‌فرض ساخته شود؛ کاربر خودش می‌سازد.
    return { version: 1, defaultApplied: parsed?.defaultApplied === true, agents }
  } catch (error) {
    throw new HttpError(500, `فایل ایجنت‌ها خوانده نشد: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/** نوشتن فایل ذخیره‌سازی. */
async function saveStore(store) {
  const path = storePath()
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(store, null, 2)}\n`, 'utf8')
}

/** شناسهٔ پریست متناظر یک ایجنت. */
function presetIdOf(agentId) {
  return `${PRESET_PREFIX}${agentId}`
}

/** شناسهٔ ایجنت از شناسهٔ پریست. */
function agentIdOf(presetId) {
  return presetId.startsWith(PRESET_PREFIX) ? presetId.slice(PRESET_PREFIX.length) : null
}

/**
 * مسیر ریشهٔ مهارت اختصاصی یک ایجنت را می‌سازد: symlink به پوشه یا فایل هر
 * مهارت انتخاب‌شده، تا `skill-filesystem` فقط همان‌ها را ببیند.
 * @param agent - تعریف ایجنت.
 * @param skills - فهرست مهارت‌های موجود (نام/path/kind).
 * @returns مسیر ریشهٔ ساخته‌شده، یا undefined.
 */
async function materializeSkillRoot(agent, skills) {
  if (agent.skills.length === 0) return undefined
  const root = join(dataRoot(), 'skills', agent.id)
  await rm(root, { recursive: true, force: true })
  await mkdir(root, { recursive: true })
  for (const wanted of agent.skills) {
    const skill = skills.find(row => row.name === wanted)
    if (skill === undefined) continue
    const source = skill.kind === 'bundle' ? dirname(skill.path) : skill.path
    const target = skill.kind === 'bundle' ? join(root, skill.name) : join(root, `${skill.name}.md`)
    try {
      await symlink(source, target, 'dir')
    } catch {
      try {
        await symlink(source, target)
      } catch {
        /* مهارت ناسازگار نادیده گرفته می‌شود */
      }
    }
  }
  return root
}

/** فهرست مهارت‌های موجود برای انتخاب (از همهٔ ریشه‌های پروژه‌ای و کاربری). */
async function listSkills(ctx) {
  const skills = ctx.get('skills')
  if (skills === undefined) return []
  const candidates = new Set([process.cwd()])
  try {
    const workingDirectory = ctx.get('workingDirectory')
    if (typeof workingDirectory?.defaultDirectory === 'string' && workingDirectory.defaultDirectory !== '') {
      candidates.add(workingDirectory.defaultDirectory)
    }
  } catch {
    /* سرویس در دسترس نیست */
  }
  try {
    for (const workspace of ctx.get('workspaceRegistry')?.list?.() ?? []) {
      if (typeof workspace?.path === 'string' && workspace.path !== '') candidates.add(workspace.path)
    }
  } catch {
    /* سرویس در دسترس نیست */
  }
  const byName = new Map()
  const collect = async options => {
    try {
      for (const row of await skills.list(options)) {
        if (typeof row?.name === 'string' && !byName.has(row.name)) byName.set(row.name, row)
      }
    } catch {
      /* این ریشه مهارت ندارد */
    }
  }
  for (const cwd of candidates) await collect({ cwd })
  if (byName.size === 0) await collect({})
  return [...byName.values()]
    .map(row => ({
      name: row.name,
      description: row.description ?? '',
      path: row.path ?? '',
      kind: row.path !== undefined && basename(row.path).toLowerCase() === 'skill.md' ? 'bundle' : 'file',
      source: String(row.source ?? ''),
    }))
    .filter(row => row.path !== '')
}

/** فهرست سرورها و ابزارهای MCP برای انتخاب در فرم ایجنت. */
function listMcp(ctx) {
  const out = new Map()
  const tools = ctx.get('tools')
  let names = []
  try {
    names = (tools?.definitions() ?? []).map(definition => definition.name).filter(name => typeof name === 'string' && name.startsWith('mcp__'))
  } catch {
    names = []
  }
  for (const name of names) {
    const parts = name.split('__')
    const server = parts.length >= 3 ? parts[1] : '?'
    if (!out.has(server)) out.set(server, [])
    out.get(server).push(name)
  }
  try {
    const descriptor = ctx.settings?.describe?.().find(row => row.ns === 'mcp-manager')
    const servers = descriptor?.value?.servers ?? {}
    for (const entryName of Object.keys(servers)) {
      if (!out.has(entryName)) out.set(entryName, [])
    }
  } catch {
    /* تنظیمات در دسترس نیست */
  }
  return [...out.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([server, serverTools]) => ({ server, tools: serverTools.sort() }))
}

/**
 * فهرست پریست‌های دسترسی (permission presets) از پیکربندی مؤثر.
 * ردیف permission فقط «defaultPreset» را volatile نگه می‌دارد، پس جدول presets از
 * configEditor خوانده می‌شود (لایهٔ ارث‌بری + بازنویسی پروفایل).
 */
function listPermissionPresets(ctx) {
  const editor = ctx.get('configEditor')
  if (editor === undefined) return []
  try {
    const rows = editor.configuration()
    const row = rows.find(item => item.entry.options.id === 'permission') ?? rows.find(item => item.entry.options.id === 'permission-presets')
    if (row === undefined) return []
    const inherited = row.inherited?.presets ?? {}
    const override = row.override?.presets ?? {}
    const presets = { ...inherited, ...override }
    return Object.entries(presets).map(([presetName, value]) => ({
      name: presetName,
      sandbox: value?.sandbox ?? '',
      approval: value?.approval ?? '',
    }))
  } catch {
    return []
  }
}

/** مسیر مهارت‌های همراه پریست (dsh-doc) در همین نصب. */
function bundledSkillDir(ctx) {
  try {
    const base = ctx.baseUrl ?? import.meta.url
    const require = createRequire(base)
    return join(dirname(require.resolve('@deepseek-ai/dsh-agent-preset/package.json')), 'skills')
  } catch {
    return undefined
  }
}

/**
 * ساخت ترکیب (composition) پریست یک ایجنت.
 * @param ctx - context پلاگین.
 * @param agent - تعریف ایجنت.
 * @param skillRoot - ریشهٔ مهارت اختصاصی، اگر ایجنت زیرمجموعه انتخاب کرده باشد.
 * @returns فهرست ردیف‌های پلاگین برای `agentPresets.register()`.
 */
// 🔴 `async` لازم است: این تابع برای آماده‌بودن زیرایجنت‌های بیرونی
//    `await subagentReadiness(...)` می‌کند. بدون آن، فایل خطای نحوی می‌دهد و
//    پلاگین اصلاً بارگذاری نمی‌شود («Unexpected reserved word: await»).
async function buildComposition(ctx, agent, skillRoot) {
  const bundled = bundledSkillDir(ctx)
  const skillConfig = skillRoot !== undefined
    ? { includeDefaultRoots: false, customSkillDirs: [skillRoot] }
    : {
        includeDefaultRoots: true,
        ...bundled === undefined ? {} : { customSkillDirs: [bundled] },
      }

  const rows = [
    {
      id: 'persona',
      name: '@deepseek-ai/dsh-persona',
      config: {
        prefix: agent.instructions.trim() !== ''
          ? agent.instructions
          : `You are ${agent.name}, a focused agent powered by the {{model}} model.`,
      },
    },
    { id: 'agent-instructions', name: '@deepseek-ai/dsh-agent-instructions', config: { maxBytes: 65536 } },
    { id: 'time-context', name: '@deepseek-ai/dsh-time-context' },
    { id: 'tool-bash', name: '@deepseek-ai/dsh-tool-bash', disabled: process.platform === 'win32' },
    { id: 'tool-pwsh', name: '@deepseek-ai/dsh-tool-pwsh', disabled: process.platform !== 'win32' },
    { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs', config: { applyPatch: false } },
    { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', config: { sampleOverCapGlobResults: false } },
    { id: 'tool-jobs', name: '@deepseek-ai/dsh-tool-jobs' },
    { id: 'tool-schedule', name: '@deepseek-ai/dsh-tool-schedule' },
    { id: 'skill-filesystem', name: '@deepseek-ai/dsh-skill-filesystem', config: skillConfig },
    { id: 'tool-skill', name: '@deepseek-ai/dsh-tool-skill' },
    { id: 'command-goal', name: '@deepseek-ai/dsh-command-goal' },
    { id: 'tool-goal', name: '@deepseek-ai/dsh-tool-goal' },
    {
      id: 'planning',
      name: 'cordis:group',
      group: true,
      isolate: { planMode: true },
      config: [{ id: 'plan-mode', name: '@deepseek-ai/dsh-plan-mode', config: { section: PLAN_MODE_SECTION } }],
    },
    {
      id: 'compaction',
      name: 'cordis:group',
      group: true,
      isolate: { compaction: true, toolResultPruner: true },
      config: [
        { id: 'compaction-basic', name: '@deepseek-ai/dsh-compaction-basic' },
        { id: 'command-compact', name: '@deepseek-ai/dsh-command-compact' },
        { id: 'tool-result-pruner', name: '@deepseek-ai/dsh-compaction-tool-result-pruner', config: { thresholdChars: 8192, headChars: 4096, tailChars: 1024 } },
      ],
    },
    { id: 'tool-ask-user', name: '@deepseek-ai/dsh-tool-ask-user' },
    { id: 'tool-todo', name: '@deepseek-ai/dsh-tool-todo', config: { allowParallelInProgress: true } },
    { id: 'tool-web', name: '@deepseek-ai/dsh-tool-web', config: { fetch: true, searchTimeoutMs: 60000 } },
    { id: 'present', name: '@deepseek-ai/dsh-tool-present' },
    { id: 'tool-plugin-manager', name: '@deepseek-ai/dsh-plugin-manager/tools', disabled: ctx.get('profileContext') === undefined },
    { id: 'tool-plugin-market', name: '@deepseek-ai/dsh-plugin-market/tools', disabled: true },
  ]

  if (agent.leader) {
    const chosen = Array.isArray(agent.subagents) && agent.subagents.length > 0 ? agent.subagents : ['spawn', 'fork']
    const delegation = []
    if (chosen.includes('spawn')) {
      delegation.push({ id: 'tool-subagent', name: '@deepseek-ai/dsh-tool-subagent', config: { provider: 'spawn', toolName: 'subagent', modelSelection: true, modelDiscovery: true } })
    }
    if (chosen.includes('fork')) {
      delegation.push({ id: 'tool-subagent-fork', name: '@deepseek-ai/dsh-tool-subagent', config: { provider: 'fork', toolName: 'subagent_fork' } })
    }
    // زیرایجنت‌های بیرونی فقط اگر واقعاً وصل و وارد شده باشند به ترکیب می‌آیند.
    for (const id of ['codex', 'claude-code']) {
      if (!chosen.includes(id)) continue
      const readiness = await subagentReadiness(ctx, id)
      if (!readiness.ready) continue
      delegation.push({
        id: id === 'codex' ? 'tool-subagent-codex' : 'tool-subagent-claude-code',
        name: '@deepseek-ai/dsh-tool-subagent',
        config: { provider: id === 'codex' ? 'codex' : 'claude-code', toolName: SUBAGENT_ROWS[id].toolName, maxDepth: 'provider-managed' },
      })
    }
    if (delegation.length > 0) {
      rows.push({
        id: 'delegation',
        name: 'cordis:group',
        group: true,
        isolate: { workflowEngine: true },
        config: [
          { id: 'tool-subagent-control', name: '@deepseek-ai/dsh-tool-subagent-control', config: { interrupt: false } },
          ...delegation,
          { id: 'workflow-ptc', name: '@deepseek-ai/dsh-workflow-ptc', config: { provider: 'spawn' } },
          { id: 'tool-workflow', name: '@deepseek-ai/dsh-tool-workflow' },
            ],
      })
    }
  }

  const policyConfig = {}
  if (agent.temperature !== null) policyConfig.temperature = agent.temperature
  if (agent.maxTokens !== null) policyConfig.maxTokens = agent.maxTokens
  if (agent.mcpMode !== 'all') {
    policyConfig.mcpMode = agent.mcpMode
    policyConfig.mcpTools = agent.mcpTools
  }
  if (Object.keys(policyConfig).length > 0) {
    rows.push({ id: 'studio-policy', name: POLICY_ROW, config: policyConfig })
  }

  return rows
}

/** ثبت همهٔ پریست‌های ایجنت‌ها؛ قبلی‌ها را آزاد می‌کند. */
async function registerPresets(ctx, disposers, store, skills, diagnostics) {
  for (const dispose of disposers.splice(0)) {
    try {
      await dispose()
    } catch (error) {
      ctx.logger?.warn?.('agents-studio: disposing preset failed: %s', String(error))
    }
  }
  for (const agent of store.agents) {
    let skillRoot
    try {
      skillRoot = await materializeSkillRoot(agent, skills)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (Array.isArray(diagnostics)) diagnostics.push({ id: agent.id, error: `skill root: ${message}` })
      ctx.logger?.warn?.('agents-studio: skill root for %s failed: %s', agent.id, message)
    }
    const definition = {
      id: presetIdOf(agent.id),
      name: `${agent.emoji !== '' ? `${agent.emoji} ` : ''}${agent.name}`,
      description: agent.description !== '' ? agent.description : `ایجنت ${agent.name}`,
      order: 100 + agent.order,
      plugins: await buildComposition(ctx, agent, skillRoot),
    }
    try {
      const dispose = await ctx.agentPresets.register(definition)
      disposers.push(dispose)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (Array.isArray(diagnostics)) diagnostics.push({ id: definition.id, error: message })
      ctx.logger?.warn?.('agents-studio: preset %s failed: %s', definition.id, message)
    }
  }
}

/** پیدا کردن ایجنت از شناسهٔ پریست. */
function agentOfPreset(store, presetId) {
  const agentId = agentIdOf(presetId)
  return agentId === null ? undefined : store.agents.find(agent => agent.id === agentId)
}

/** تنظیم پیش‌فرض پروفایل روی یک پریست (اگر پروفایل پروفایل‌محور باشد). */
async function setProfileDefault(ctx, presetId) {
  const editor = ctx.get('configEditor')
  if (editor === undefined) throw new HttpError(409, 'ویرایشگر تنظیمات در این پروفایل فعال نیست.')
  const entry = editor.entries().find(row => row.options.id === 'agent-preset-registry')
  if (entry === undefined) throw new HttpError(409, 'ردیف agent-preset-registry پیدا نشد.')
  await editor.edit(entry, current => ({ ...current, selectedDefault: presetId }))
}

/** اعمال یک ایجنت روی یک گفتگوی زنده: پریست، مدل و دسترسی. */
async function applyAgentToSession(ctx, store, sessionId, agent) {
  const agents = ctx.get('agents')
  const agent_ = agents?.get?.(sessionId)
  if (agent_ === undefined || agent_ === null) throw new HttpError(404, 'این گفتگو در حال حاضر فعال نیست.')
  const presetId = presetIdOf(agent.id)
  const applied = []
  let locked = false
  let lockedReason = ''
  try {
    await ctx.agentPresets.select(agent_, presetId)
    applied.push('preset')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (!message.includes('already started')) throw new HttpError(409, `انتخاب ایجنت ناموفق بود: ${message}`)
    // گفتگو شروع شده است: ترکیب (دستورالعمل/مهارت/MCP) قابل تغییر نیست، اما مدل و دسترسی می‌توانند اعمال شوند.
    locked = true
    lockedReason = 'این گفتگو شروع شده و ترکیب آن (دستورالعمل، مهارت‌ها و MCP) قفل است؛ برای ترکیب کامل یک گفتگوی تازه با این ایجنت بسازید.'
  }
  if (agent.provider !== '' && agent.model !== '') {
    try {
      agent_.model.select({
        provider: agent.provider,
        model: agent.model,
        ...agent.reasoningEffort === '' ? {} : { reasoningEffort: agent.reasoningEffort },
      })
      applied.push('model')
    } catch (error) {
      ctx.logger?.warn?.('agents-studio: model apply failed: %s', String(error))
    }
  }
  if (agent.permissionPreset !== '') {
    // مسیر ترجیحی: سرویس permissionPresets سطح نشست را عوض می‌کند و پیش‌فرض پروفایل را دست نمی‌زند.
    let appliedPermission = false
    try {
      const permissionPresets = ctx.get('permissionPresets')
      if (permissionPresets !== undefined && typeof permissionPresets.set === 'function') {
        permissionPresets.set(agent_.session, agent.permissionPreset)
        appliedPermission = true
      }
    } catch (error) {
      ctx.logger?.warn?.('agents-studio: permissionPresets.set failed: %s', String(error))
    }
    if (!appliedPermission) {
      try {
        const commands = ctx.get('commands')
        if (commands !== undefined) {
          await commands.execute(agent_, `/permission ${agent.permissionPreset}`)
          appliedPermission = true
        }
      } catch (error) {
        ctx.logger?.warn?.('agents-studio: permission command failed: %s', String(error))
      }
    }
    if (appliedPermission) applied.push('permission')
  }
  return { presetId, applied, locked, lockedReason }
}

/** خواندن بدنهٔ JSON درخواست. */
async function readJson(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'حجم درخواست بیش از حد مجاز است.')
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'بدنهٔ درخواست JSON معتبر نیست.')
  }
}

/** مسیریابی و پاسخ‌دهی. */
async function handle(runtime, httpCtx, req, res) {
  const { ctx, store: storeRef, disposers, diagnostics, ensureDefault } = runtime
  const rejection = httpCtx.connection.requestRejection({ headers: req.headers })
  if (rejection !== undefined) {
    res.writeHead(rejection, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ error: 'دسترسی به این سرویس مجاز نیست.' }))
    return
  }
  const url = new URL(req.url ?? '/', 'http://localhost')
  const route = url.pathname.slice(ROUTE.length) || '/'
  const method = req.method ?? 'GET'
  const send = (status, payload) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify(payload))
  }

/** کاتالوگ مدل‌ها از رجیستری زندهٔ LLM (همان منبعی که انتخابگر چت استفاده می‌کند). */
async function modelCatalog(ctx) {
  const llm = ctx.get?.('llm')
  if (llm === undefined) return { groups: [], routableProviders: [], default: null, failures: [] }
  const groups = []
  const failures = []
  for (const provider of llm.listProviders()) {
    try {
      const models = await llm.listModels(provider.id)
      const entries = []
      for (const model of models) {
        let reasoning
        try {
          const info = await llm.resolveModelInfo(provider.id, model.id)
          if (info?.reasoning !== undefined) {
            reasoning = { efforts: (info.reasoning.efforts ?? []).map(effort => ({ id: effort.id, name: effort.name ?? effort.id })) }
          }
        } catch {}
        entries.push({ id: model.id, name: model.name ?? model.id, ...(reasoning === undefined ? {} : { reasoning }) })
      }
      if (entries.length > 0) groups.push({ id: provider.id, name: provider.name ?? provider.id, models: entries })
    } catch (error) {
      failures.push({ id: provider.id, name: provider.name ?? provider.id, message: error instanceof Error ? error.message : String(error) })
    }
  }
  let fallback = null
  try {
    const selection = ctx.agentDefaultModel?.currentSelection?.()
    if (selection) fallback = { ...selection }
  } catch {}
  return { groups, routableProviders: groups.map(group => group.id), default: fallback, failures }
}

  try {
    const store = storeRef.current

    if (method === 'GET' && route === '/catalog') {
      send(200, await modelCatalog(ctx))
      return
    }

    if (method === 'GET' && (route === '/' || route === '/state')) {
      // هنگام بازخوانی HMR نمی‌توان تنظیمات را نوشت (تراکنش تودرتو)؛ اولین درخواست
      // رابط کاربری، در بستر تازهٔ HTTP، این کار را تمام می‌کند.
      if (store.defaultApplied !== true) void ensureDefault()
      const skills = await listSkills(ctx)
      let presets = []
      try {
        presets = await ctx.agentPresets.list()
      } catch (error) {
        ctx.logger?.warn?.('agents-studio: preset list failed: %s', String(error))
      }
      let catalog = { groups: [], routableProviders: [], default: null, failures: [] }
      try { catalog = await modelCatalog(ctx) } catch (error) { ctx.logger?.warn?.('agents-studio: catalog failed: %s', String(error)) }
      let subagents = []
      try { subagents = await listSubagents(ctx) } catch {}
      send(200, {
        subagents,
        catalog,
        agents: store.agents.map(agent => ({ ...agent, presetId: presetIdOf(agent.id) })),
        presets,
        skills,
        mcp: listMcp(ctx),
        permissionPresets: listPermissionPresets(ctx),
        defaultApplied: store.defaultApplied,
        storePath: storePath(),
        diagnostics,
        hasAgentPresets: ctx.get('agentPresets') !== undefined,
      })
      return
    }

    if (method === 'POST' && route === '/save') {
      const body = await readJson(req)
      const original = body.original === undefined || body.original === null ? null : String(body.original).trim()
      const incoming = { ...(body.agent ?? {}), builtin: body.agent?.builtin === true }
      const agent = normalizeAgent(incoming, store.agents.length)
      const clash = store.agents.find(row => row.id === agent.id && row.id !== original)
      if (clash !== undefined) throw new HttpError(409, 'ایجنتی با این شناسه از قبل وجود دارد.')
      if (original !== null && original !== agent.id) {
        const previous = store.agents.find(row => row.id === original)
        if (previous !== undefined) agent.builtin = previous.builtin
      }
      const next = original === null
        ? [...store.agents, agent]
        : store.agents.map(row => (row.id === original ? agent : row))
      const saved = { version: 1, defaultApplied: store.defaultApplied, agents: next }
      await saveStore(saved)
      storeRef.current = saved
      await registerPresets(ctx, disposers, saved, await listSkills(ctx), runtime.diagnostics)
      send(200, { ok: true, agent: { ...agent, presetId: presetIdOf(agent.id) } })
      return
    }

    if (method === 'POST' && route === '/delete') {
      const body = await readJson(req)
      const id = String(body.id ?? '').trim()
      const target = store.agents.find(row => row.id === id)
      if (target === undefined) throw new HttpError(404, 'این ایجنت پیدا نشد.')
      const next = store.agents.filter(row => row.id !== id)
      // آخرین ایجنت هم می‌تواند حذف شود؛ چیزی به‌زور ساخته نمی‌شود.
      const saved = { version: 1, defaultApplied: store.defaultApplied, agents: next }
      await saveStore(saved)
      storeRef.current = saved
      await rm(join(dataRoot(), 'skills', id), { recursive: true, force: true })
      await registerPresets(ctx, disposers, saved, await listSkills(ctx), runtime.diagnostics)
      send(200, { ok: true })
      return
    }

    if (method === 'POST' && route === '/duplicate') {
      const body = await readJson(req)
      const source = store.agents.find(row => row.id === String(body.id ?? '').trim())
      if (source === undefined) throw new HttpError(404, 'این ایجنت پیدا نشد.')
      let candidate = `${source.id}-copy`
      let index = 2
      while (store.agents.some(row => row.id === candidate)) {
        candidate = `${source.id}-copy-${index}`
        index += 1
      }
      const copy = normalizeAgent({ ...source, id: candidate, name: `${source.name} (کپی)`, builtin: false }, store.agents.length)
      const saved = { version: 1, defaultApplied: store.defaultApplied, agents: [...store.agents, copy] }
      await saveStore(saved)
      storeRef.current = saved
      await registerPresets(ctx, disposers, saved, await listSkills(ctx), runtime.diagnostics)
      send(200, { ok: true, agent: { ...copy, presetId: presetIdOf(copy.id) } })
      return
    }

    if (method === 'POST' && route === '/default') {
      const body = await readJson(req)
      const agent = store.agents.find(row => row.id === String(body.id ?? '').trim())
      if (agent === undefined) throw new HttpError(404, 'این ایجنت پیدا نشد.')
      await setProfileDefault(ctx, presetIdOf(agent.id))
      storeRef.current = { ...store, defaultApplied: true }
      await saveStore(storeRef.current)
      send(200, { ok: true, presetId: presetIdOf(agent.id) })
      return
    }

    if (method === 'POST' && route === '/apply') {
      const body = await readJson(req)
      const agent = store.agents.find(row => row.id === String(body.agentId ?? '').trim())
      if (agent === undefined) throw new HttpError(404, 'این ایجنت پیدا نشد.')
      const sessionId = String(body.sessionId ?? '').trim()
      if (sessionId === '') throw new HttpError(400, 'شناسهٔ گفتگو ارسال نشده است.')
      const result = await applyAgentToSession(ctx, store, sessionId, agent)
      send(200, { ok: true, ...result })
      return
    }

    if (method === 'POST' && route === '/refresh') {
      diagnostics.length = 0
      storeRef.current = await loadStore()
      await registerPresets(ctx, disposers, storeRef.current, await listSkills(ctx), runtime.diagnostics)
      send(200, { ok: true })
      return
    }

    throw new HttpError(404, 'این مسیر وجود ندارد.')
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500
    if (status === 500) ctx.logger?.warn?.('agents-studio: %s', error instanceof Error ? error.stack : String(error))
    send(status, { error: error instanceof Error ? error.message : 'خطای ناشناخته' })
  }
}

/**
 * ثبت مسیر HTTP و پریست‌های ایجنت‌ها.
 * @param ctx - context پلاگین.
 */
export function apply(ctx) {
  const runtime = { ctx, store: { current: { version: 1, defaultApplied: false, agents: [] } }, disposers: [], diagnostics: [] }

  /** ایجنت رهبر را (یک‌بار) به‌عنوان پیش‌فرض گفتگوهای تازه ثبت می‌کند. */
  const ensureDefault = async (attempt = 0) => {
    const store = runtime.store.current
    if (store.defaultApplied === true) return
    const leader = store.agents.find(agent => agent.id === 'leader')
    if (leader === undefined) return
    try {
      await setProfileDefault(ctx, presetIdOf(leader.id))
      runtime.store.current = { ...store, defaultApplied: true }
      await saveStore(runtime.store.current)
      ctx.logger?.info?.('agents-studio: "رهبر ارکست" به‌عنوان ایجنت پیش‌فرض ثبت شد.')
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      // نوشتن تنظیمات هنگام یک بازخوانی HMR در جریان است؛ کمی بعد دوباره تلاش می‌کنیم.
      if (/nested|in flight|busy|locked/i.test(message) && attempt < 6) {
        setTimeout(() => { void ensureDefault(attempt + 1) }, 2500 * (attempt + 1))
        return
      }
      if (!runtime.diagnostics.some(row => row.id === 'default')) runtime.diagnostics.push({ id: 'default', error: message })
      ctx.logger?.warn?.('agents-studio: setting the default preset failed: %s', message)
    }
  }

  ctx.effect(() => async () => {
    for (const dispose of runtime.disposers.splice(0)) {
      try {
        await dispose()
      } catch {
        /* آزادسازی پریست‌ها هنگام خروج */
      }
    }
  }, 'agents-studio: presets')

  runtime.ensureDefault = ensureDefault

  // پیش‌فرض پروفایل به ویرایشگر تنظیمات نیاز دارد که ممکن است دیرتر فعال شود.
  ctx.inject(['configEditor'], () => {
    void ensureDefault()
  })

  // مسیر HTTP رابط کاربری فقط در پروفایل‌هایی که وب‌سرور دارند ثبت می‌شود؛
  // در پروفایل‌های CLI/headless خود پلاگین و پریست‌ها بی‌نیاز از UI کار می‌کنند.
  ctx.inject(['webServer', 'connection'], routeCtx => {
    routeCtx.effect(
      () => routeCtx.webServer.register({ kind: 'prefix', path: ROUTE, handler: (req, res) => handle(runtime, routeCtx, req, res) }),
      'agents-studio: routes',
    )
  })

  void (async () => {
    try {
      runtime.store.current = await loadStore()
      await registerPresets(ctx, runtime.disposers, runtime.store.current, await listSkills(ctx), runtime.diagnostics)
      await ensureDefault()
    } catch (error) {
      ctx.logger?.error?.('agents-studio: startup failed: %s', error instanceof Error ? error.stack : String(error))
    }
  })()
}
