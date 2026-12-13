/**
 * dsh-agents-studio/policy — ردیف کنترل ایجنت.
 *
 * این پلاگین داخل ترکیب پریست هر ایجنت mount می‌شود و دو کار می‌کند:
 *  ۱. تنظیم دما (و سقف توکن خروجی) برای همان ایجنت، از راه waterfall رسمی
 *     `agent/request` — تنها مسیر پشتیبانی‌شدهٔ موتور برای بازنویسی کنترل‌های
 *     درخواست. سرویس‌دهنده/مدل دست‌نخورده می‌ماند (موتور تغییر آن‌ها را رد می‌کند).
 *  ۲. محدودکردن دسترسی به ابزارهای MCP: یک guard که هر فراخوانی غیرمجاز را رد
 *     می‌کند (همیشه معتبر، چون در لحظهٔ فراخوانی تصمیم می‌گیرد)، به‌همراه
 *     `tools.restrict` تا ابزارهای غیرمجاز از دید مدل هم پنهان شوند.
 */
export const name = 'agents-studio-policy'

/**
 * @param ctx - context پریست ایجنت (agent scope).
 * @param config - { temperature?, maxTokens?, mcpMode?: 'all'|'none'|'selected', mcpTools?: string[] }
 */
export function apply(ctx, config) {
  const settings = config ?? {}
  const temperature = typeof settings.temperature === 'number' && Number.isFinite(settings.temperature)
    ? settings.temperature
    : undefined
  const maxTokens = Number.isInteger(settings.maxTokens) && settings.maxTokens > 0 ? settings.maxTokens : undefined
  const mcpMode = ['all', 'none', 'selected'].includes(settings.mcpMode) ? settings.mcpMode : 'all'
  const mcpTools = new Set(Array.isArray(settings.mcpTools) ? settings.mcpTools.map(String) : [])

  // ── محدودسازی ابزارهای MCP ───────────────────────────────────────────────
  let refreshVisibility = () => {}
  if (mcpMode !== 'all') {
    const tools = ctx.get('tools')
    if (tools !== undefined) {
      // ابزارهای MCP شامل mcp__<server>__<tool> و سه ابزار عمومی منابع MCP هستند.
      const MCP_RESOURCE_TOOLS = new Set(['list_mcp_resources', 'list_mcp_resource_templates', 'read_mcp_resource'])
      const isMcpTool = value => typeof value === 'string' && (value.startsWith('mcp__') || MCP_RESOURCE_TOOLS.has(value))
      const permitted = value => mcpMode === 'selected' && mcpTools.has(value)

      // لایهٔ اجرایی: هر فراخوانی غیرمجاز رد می‌شود، حتی اگر ابزار ثبت‌شده باشد.
      ctx.effect(
        () => tools.guard(execution => {
          const target = execution?.name
          if (!isMcpTool(target)) return undefined
          return permitted(target) ? undefined : 'دسترسی این ایجنت به این ابزار MCP مجاز نیست.'
        }),
        'agents-studio: mcp guard',
      )

      // لایهٔ دید: ابزارهای غیرمجاز از فهرست ابزارهای مدل حذف می‌شوند.
      let disposeRestriction
      let signature = ''
      refreshVisibility = () => {
        let known = []
        try {
          known = tools.definitions().map(definition => definition.name).filter(isMcpTool)
        } catch {
          known = []
        }
        const deny = known.filter(name => !permitted(name)).sort()
        const next = `${mcpMode}|${deny.join(',')}`
        if (next === signature) return
        if (disposeRestriction !== undefined) {
          try {
            disposeRestriction()
          } catch {
            /* محدودیت قبلی از پیش آزاد شده است */
          }
          disposeRestriction = undefined
        }
        signature = next
        if (deny.length === 0) return
        try {
          disposeRestriction = tools.restrict({ deny })
        } catch {
          // نام‌ها هنوز در دید این scope نیستند؛ درخواست بعدی دوباره تلاش می‌کند.
          signature = ''
        }
      }

      ctx.effect(() => () => {
        if (disposeRestriction !== undefined) {
          try {
            disposeRestriction()
          } catch {
            /* آزادسازی نهایی */
          }
          disposeRestriction = undefined
        }
      }, 'agents-studio: mcp visibility')
    }
  }

  // ── تنها شنوندهٔ waterfall: دما/سقف توکن + تازه‌سازی دید ابزارها ─────────
  if (temperature !== undefined || maxTokens !== undefined || mcpMode !== 'all') {
    ctx.on('agent/request', async (_payload, next) => {
      const current = await next()
      refreshVisibility()
      if (temperature === undefined && maxTokens === undefined) return current
      return {
        ...current,
        ...temperature === undefined ? {} : { temperature },
        ...maxTokens === undefined ? {} : { maxTokens },
      }
    })
  }

  refreshVisibility()
}
