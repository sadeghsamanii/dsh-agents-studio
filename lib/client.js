window.__ModuleLoader__.load({id:"dsh-agents-studio",factory:require=>{
var module={exports:{}};var exports=module.exports;
/**
 * dsh-agents-studio — browser half.
 *
 * دو سطح رابط کاربری:
 *  • پنل «مدیریت ایجنت‌ها» در نوار کنار: ساخت، ویرایش، کپی، حذف و پیش‌فرض‌کردن
 *    ایجنت‌ها با دستورالعمل، مدل/سرویس، دما، دسترسی، مهارت‌ها و ابزارهای MCP.
 *  • گزینش ایجنت داخل نوار ورودی هر گفتگو، کنار انتخاب مدل و دسترسی.
 */
const React = require('react')
const { useCallback, useEffect, useMemo, useRef, useState } = React
// ---- src/client/dict.js (inline) ----
/**
 * دیکشنری‌های سه‌زبانهٔ «استودیوی ایجنت‌ها».
 *
 * کلید هر ورودی، خودِ متن فارسی است تا جابه‌جایی کد به `t(...)` ساده و بی‌خطر بماند.
 *  • EN_DICT — ترجمهٔ انگلیسی هر کلید
 *  • FA_DICT — نگاشت همانی (کلید === مقدار)
 *  • AR_DICT — ترجمهٔ عربی فصیح هر کلید
 *
 * هر سه دیکشنری باید دقیقاً همان مجموعهٔ کلید را داشته باشند و جای‌نگهدارهایی
 * مانند {count} و {name} در مقدار انگلیسی/عربی عیناً حفظ شوند.
 */

const EN_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.': 'Server response could not be read; your session may have expired. Reload the page.',
  'خطای سرور ({status})': 'Server error ({status})',
  'بستن': 'Close',
  'همهٔ مهارت‌ها (پیش‌فرض)': 'All skills (default)',
  'فقط انتخاب‌شده‌ها': 'Selected only',
  'انتخاب همه': 'Select all',
  'جست‌وجوی مهارت…': 'Search skills…',
  'بدون انتخاب، ایجنت به همهٔ مهارت‌های موجود دسترسی دارد.': 'With no selection, the agent can use every available skill.',
  'فقط {count} مهارت انتخاب‌شده در اختیار این ایجنت قرار می‌گیرد (بقیه در ترکیب دیده نمی‌شوند).': 'Only {count} selected skills are available to this agent (the rest are hidden from the composition).',
  '{count} ابزار': '{count} tools',
  'هنوز ابزاری از این سرور ثبت نشده است.': 'No tools have been registered for this server yet.',
  'هیچ سرور MCPی در این پروفایل تنظیم نشده است. از پنل «مدیریت اتصالات» یکی اضافه کنید.': 'No MCP server is configured in this profile. Add one from the "Connections" panel.',
  '{selected} از {total} ابزار MCP انتخاب شده است.': '{selected} of {total} MCP tools selected.',
  'همهٔ MCPها': 'All MCP servers',
  'بدون MCP': 'No MCP',
  'ابزارهای انتخابی': 'Selected tools',
  'این ایجنت به همهٔ ابزارهای همهٔ سرورهای MCP دسترسی دارد.': 'This agent can use every tool from every MCP server.',
  'این ایجنت به هیچ ابزار MCPی دسترسی ندارد.': 'This agent has no access to any MCP tool.',
  'ایجنت «{name}» ذخیره شد.': 'Agent "{name}" saved.',
  'ویرایش ایجنت — {name}': 'Edit agent — {name}',
  'ایجنت تازه': 'New agent',
  'پریست: {preset}': 'Preset: {preset}',
  'شناسه با حروف کوچک انگلیسی و خط تیره': 'Lowercase English letters and hyphens',
  'انصراف': 'Cancel',
  'در حال ذخیره…': 'Saving…',
  'ذخیره': 'Save',
  'شناسه (انگلیسی، یکتا)': 'ID (English, unique)',
  'نام نمایشی': 'Display name',
  'دستیار فروش': 'Sales assistant',
  'ایموجی (اختیاری)': 'Emoji (optional)',
  'توضیح کوتاه': 'Short description',
  'چه کاری انجام می‌دهد؟': 'What does it do?',
  'دستورالعمل اختصاصی (System Prompt)': 'Custom instructions (System Prompt)',
  'قواعد کار، لحن پاسخ، محدودیت‌ها و معیار پذیرش را بنویسید.': 'Describe the working rules, response tone, constraints and acceptance criteria.',
  'هیچ سرویس مدلی در دسترس نیست. در «تنظیمات → مدل‌ها» یک ارائه‌دهنده اضافه یا فعال کنید تا این فهرست پر شود.': 'No model service is available. Add or enable a provider in Settings → Models to populate this list.',
  '(خطای سرویس‌ها: {details})': '(service errors: {details})',
  'سرویس (Provider)': 'Provider',
  '— پیش‌فرض نشست —': '— Session default —',
  'مدل': 'Model',
  '— مدلی برای این سرویس نیست —': '— No model for this service —',
  '— پیش‌فرض سرویس —': '— Service default —',
  'میزان استدلال': 'Reasoning effort',
  '— پیش‌فرض مدل —': '— Model default —',
  'دما (Temperature) — خالی یعنی پیش‌فرض مدل': 'Temperature — empty means the model default',
  'پاک': 'Clear',
  '۰': '0',
  '۰٫۷': '0.7',
  '۱': '1',
  'سقف توکن خروجی (اختیاری)': 'Max output tokens (optional)',
  'دسترسی (پریست مجوز)': 'Permission (preset)',
  '— پیش‌فرض پروفایل —': '— Profile default —',
  'نقش': 'Role',
  'رهبر تیم: ابزارهای ساب‌ایجنت، ورک‌فلو و تیم را داشته باشد': 'Team leader: give it subagent, workflow and team tools',
  'مهارت‌های مجاز': 'Allowed skills',
  'دسترسی MCP': 'MCP access',
  'پیش‌فرض نشست': 'Session default',
  'مدل:': 'Model:',
  'دما: {value}': 'Temperature: {value}',
  'پیش‌فرض مدل': 'model default',
  'مهارت‌ها: همه': 'Skills: all',
  'مهارت‌ها: {count} مورد': 'Skills: {count}',
  'MCP: همه': 'MCP: all',
  'MCP: بدون دسترسی': 'MCP: no access',
  'MCP: {count} ابزار انتخابی': 'MCP: {count} selected tools',
  'دسترسی: {name}': 'Permission: {name}',
  'ویرایش': 'Edit',
  'کپی': 'Copy',
  'پیش‌فرض کن': 'Make default',
  'حذف': 'Delete',
  'پیش‌فرض': 'Default',
  'رهبر تیم': 'Team leader',
  'ساختهٔ سیستم': 'System built-in',
  'بدون توضیح': 'No description',
  'ایجنت «{name}» حذف شد.': 'Agent "{name}" deleted.',
  'کپی ساخته شد: {id}': 'Copy created: {id}',
  '«{name}» ایجنت پیش‌فرض گفتگوهای تازه شد.': '"{name}" is now the default agent for new conversations.',
  'مدیریت ایجنت‌ها': 'Agents',
  'برای هر کار یک ایجنت بسازید: دستورالعمل اختصاصی، سرویس و مدل، دما، دسترسی، مهارت‌ها و ابزارهای MCP. سپس در نوار ورودی هر گفتگو آن را انتخاب کنید.': 'Build an agent for each job: custom instructions, provider and model, temperature, permissions, skills and MCP tools. Then pick it from the input bar of any conversation.',
  'در حال بازخوانی…': 'Reloading…',
  'بازخوانی': 'Reload',
  'در حال خواندن ایجنت‌ها…': 'Loading agents…',
  'هنوز ایجنتی ساخته نشده است.': 'No agent has been created yet.',
  'فایل تنظیمات: {path}': 'Config file: {path}',
  'حذف ایجنت': 'Delete agent',
  'حذف قطعی': 'Delete permanently',
  'ایجنت «{name}» و پریست آن حذف می‌شود.': 'Agent "{name}" and its preset will be deleted.',
  'ایجنت اعمال شد ({changes}).': 'Agent applied ({changes}).',
  'بدون تغییر': 'no changes',
  'انتخاب ایجنت این گفتگو': 'Select the agent for this conversation',
  'انتخاب ایجنت این گفتگو — این گفتگو شروع شده؛ ترکیب (دستورالعمل/مهارت/MCP) قفل است اما مدل و دسترسی اعمال می‌شود.': 'Select the agent for this conversation — this conversation has started; the composition (instructions/skills/MCP) is locked, but model and permissions are applied.',
  'انتخاب ایجنت': 'Select agent',
  'ایجنت پیش‌فرض': 'Default agent',
  // ---- پیام‌های نیمهٔ Host (src/host/) ----
  'رهبر ارکست': 'Orchestra leader',
  'رهبر پیش‌فرض: کار را به ساب‌ایجنت‌ها و تیم تقسیم می‌کند و نتیجهٔ نهایی را می‌سازد.': 'Default leader: splits the work across subagents and the team, then assembles the final result.',
  'شناسهٔ ایجنت باید حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل sales-bot).': 'Agent ID must use lowercase English letters, digits and hyphens (e.g. sales-bot).',
  'دما باید عددی بین ۰ و ۲ باشد.': 'Temperature must be a number between 0 and 2.',
  'سقف توکن خروجی باید عددی درست و بزرگ‌تر از صفر باشد.': 'Max output tokens must be a positive integer.',
  'ساب‌ایجنت داخلی (spawn)': 'Built-in subagent (spawn)',
  'فورک همین گفتگو (fork)': 'Fork this conversation (fork)',
  'Codex (زیرایجنت بیرونی)': 'Codex (external subagent)',
  'Claude Code (زیرایجنت بیرونی)': 'Claude Code (external subagent)',
  'ناشناخته': 'Unknown',
  'در این پروفایل نصب یا فعال نیست': 'Not installed or enabled in this profile',
  'با کلید API': 'With an API key',
  'با ورود حساب': 'With an account sign-in',
  'در تنظیمات وارد نشده است': 'Not signed in from settings',
  'فایل ایجنت‌ها خوانده نشد: {error}': 'Could not read the agents file: {error}',
  'ایجنت {name}': 'Agent {name}',
  'ویرایشگر تنظیمات در این پروفایل فعال نیست.': 'The settings editor is not enabled in this profile.',
  'ردیف agent-preset-registry پیدا نشد.': 'The agent-preset-registry row was not found.',
  'این گفتگو در حال حاضر فعال نیست.': 'This conversation is not active right now.',
  'انتخاب ایجنت ناموفق بود: {message}': 'Applying the agent failed: {message}',
  'این گفتگو شروع شده و ترکیب آن (دستورالعمل، مهارت‌ها و MCP) قفل است؛ برای ترکیب کامل یک گفتگوی تازه با این ایجنت بسازید.': 'This conversation has already started and its composition (instructions, skills and MCP) is locked; create a new conversation with this agent for the full composition.',
  'حجم درخواست بیش از حد مجاز است.': 'The request body is too large.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'The request body is not valid JSON.',
  'دسترسی به این سرویس مجاز نیست.': 'Access to this service is not allowed.',
  'ایجنتی با این شناسه از قبل وجود دارد.': 'An agent with this ID already exists.',
  'این ایجنت پیدا نشد.': 'This agent was not found.',
  '{name} (کپی)': '{name} (copy)',
  'شناسهٔ گفتگو ارسال نشده است.': 'No conversation ID was sent.',
  'این مسیر وجود ندارد.': 'This route does not exist.',
  'خطای ناشناخته': 'Unknown error',
  'agents-studio: "رهبر ارکست" به‌عنوان ایجنت پیش‌فرض ثبت شد.': 'agents-studio: "Orchestra leader" registered as the default agent.',
  'دسترسی این ایجنت به این ابزار MCP مجاز نیست.': 'This agent is not allowed to use this MCP tool.',
}

const FA_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.': 'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.',
  'خطای سرور ({status})': 'خطای سرور ({status})',
  'بستن': 'بستن',
  'همهٔ مهارت‌ها (پیش‌فرض)': 'همهٔ مهارت‌ها (پیش‌فرض)',
  'فقط انتخاب‌شده‌ها': 'فقط انتخاب‌شده‌ها',
  'انتخاب همه': 'انتخاب همه',
  'جست‌وجوی مهارت…': 'جست‌وجوی مهارت…',
  'بدون انتخاب، ایجنت به همهٔ مهارت‌های موجود دسترسی دارد.': 'بدون انتخاب، ایجنت به همهٔ مهارت‌های موجود دسترسی دارد.',
  'فقط {count} مهارت انتخاب‌شده در اختیار این ایجنت قرار می‌گیرد (بقیه در ترکیب دیده نمی‌شوند).': 'فقط {count} مهارت انتخاب‌شده در اختیار این ایجنت قرار می‌گیرد (بقیه در ترکیب دیده نمی‌شوند).',
  '{count} ابزار': '{count} ابزار',
  'هنوز ابزاری از این سرور ثبت نشده است.': 'هنوز ابزاری از این سرور ثبت نشده است.',
  'هیچ سرور MCPی در این پروفایل تنظیم نشده است. از پنل «مدیریت اتصالات» یکی اضافه کنید.': 'هیچ سرور MCPی در این پروفایل تنظیم نشده است. از پنل «مدیریت اتصالات» یکی اضافه کنید.',
  '{selected} از {total} ابزار MCP انتخاب شده است.': '{selected} از {total} ابزار MCP انتخاب شده است.',
  'همهٔ MCPها': 'همهٔ MCPها',
  'بدون MCP': 'بدون MCP',
  'ابزارهای انتخابی': 'ابزارهای انتخابی',
  'این ایجنت به همهٔ ابزارهای همهٔ سرورهای MCP دسترسی دارد.': 'این ایجنت به همهٔ ابزارهای همهٔ سرورهای MCP دسترسی دارد.',
  'این ایجنت به هیچ ابزار MCPی دسترسی ندارد.': 'این ایجنت به هیچ ابزار MCPی دسترسی ندارد.',
  'ایجنت «{name}» ذخیره شد.': 'ایجنت «{name}» ذخیره شد.',
  'ویرایش ایجنت — {name}': 'ویرایش ایجنت — {name}',
  'ایجنت تازه': 'ایجنت تازه',
  'پریست: {preset}': 'پریست: {preset}',
  'شناسه با حروف کوچک انگلیسی و خط تیره': 'شناسه با حروف کوچک انگلیسی و خط تیره',
  'انصراف': 'انصراف',
  'در حال ذخیره…': 'در حال ذخیره…',
  'ذخیره': 'ذخیره',
  'شناسه (انگلیسی، یکتا)': 'شناسه (انگلیسی، یکتا)',
  'نام نمایشی': 'نام نمایشی',
  'دستیار فروش': 'دستیار فروش',
  'ایموجی (اختیاری)': 'ایموجی (اختیاری)',
  'توضیح کوتاه': 'توضیح کوتاه',
  'چه کاری انجام می‌دهد؟': 'چه کاری انجام می‌دهد؟',
  'دستورالعمل اختصاصی (System Prompt)': 'دستورالعمل اختصاصی (System Prompt)',
  'قواعد کار، لحن پاسخ، محدودیت‌ها و معیار پذیرش را بنویسید.': 'قواعد کار، لحن پاسخ، محدودیت‌ها و معیار پذیرش را بنویسید.',
  'هیچ سرویس مدلی در دسترس نیست. در «تنظیمات → مدل‌ها» یک ارائه‌دهنده اضافه یا فعال کنید تا این فهرست پر شود.': 'هیچ سرویس مدلی در دسترس نیست. در «تنظیمات → مدل‌ها» یک ارائه‌دهنده اضافه یا فعال کنید تا این فهرست پر شود.',
  '(خطای سرویس‌ها: {details})': '(خطای سرویس‌ها: {details})',
  'سرویس (Provider)': 'سرویس (Provider)',
  '— پیش‌فرض نشست —': '— پیش‌فرض نشست —',
  'مدل': 'مدل',
  '— مدلی برای این سرویس نیست —': '— مدلی برای این سرویس نیست —',
  '— پیش‌فرض سرویس —': '— پیش‌فرض سرویس —',
  'میزان استدلال': 'میزان استدلال',
  '— پیش‌فرض مدل —': '— پیش‌فرض مدل —',
  'دما (Temperature) — خالی یعنی پیش‌فرض مدل': 'دما (Temperature) — خالی یعنی پیش‌فرض مدل',
  'پاک': 'پاک',
  '۰': '۰',
  '۰٫۷': '۰٫۷',
  '۱': '۱',
  'سقف توکن خروجی (اختیاری)': 'سقف توکن خروجی (اختیاری)',
  'دسترسی (پریست مجوز)': 'دسترسی (پریست مجوز)',
  '— پیش‌فرض پروفایل —': '— پیش‌فرض پروفایل —',
  'نقش': 'نقش',
  'رهبر تیم: ابزارهای ساب‌ایجنت، ورک‌فلو و تیم را داشته باشد': 'رهبر تیم: ابزارهای ساب‌ایجنت، ورک‌فلو و تیم را داشته باشد',
  'مهارت‌های مجاز': 'مهارت‌های مجاز',
  'دسترسی MCP': 'دسترسی MCP',
  'پیش‌فرض نشست': 'پیش‌فرض نشست',
  'مدل:': 'مدل:',
  'دما: {value}': 'دما: {value}',
  'پیش‌فرض مدل': 'پیش‌فرض مدل',
  'مهارت‌ها: همه': 'مهارت‌ها: همه',
  'مهارت‌ها: {count} مورد': 'مهارت‌ها: {count} مورد',
  'MCP: همه': 'MCP: همه',
  'MCP: بدون دسترسی': 'MCP: بدون دسترسی',
  'MCP: {count} ابزار انتخابی': 'MCP: {count} ابزار انتخابی',
  'دسترسی: {name}': 'دسترسی: {name}',
  'ویرایش': 'ویرایش',
  'کپی': 'کپی',
  'پیش‌فرض کن': 'پیش‌فرض کن',
  'حذف': 'حذف',
  'پیش‌فرض': 'پیش‌فرض',
  'رهبر تیم': 'رهبر تیم',
  'ساختهٔ سیستم': 'ساختهٔ سیستم',
  'بدون توضیح': 'بدون توضیح',
  'ایجنت «{name}» حذف شد.': 'ایجنت «{name}» حذف شد.',
  'کپی ساخته شد: {id}': 'کپی ساخته شد: {id}',
  '«{name}» ایجنت پیش‌فرض گفتگوهای تازه شد.': '«{name}» ایجنت پیش‌فرض گفتگوهای تازه شد.',
  'مدیریت ایجنت‌ها': 'مدیریت ایجنت‌ها',
  'برای هر کار یک ایجنت بسازید: دستورالعمل اختصاصی، سرویس و مدل، دما، دسترسی، مهارت‌ها و ابزارهای MCP. سپس در نوار ورودی هر گفتگو آن را انتخاب کنید.': 'برای هر کار یک ایجنت بسازید: دستورالعمل اختصاصی، سرویس و مدل، دما، دسترسی، مهارت‌ها و ابزارهای MCP. سپس در نوار ورودی هر گفتگو آن را انتخاب کنید.',
  'در حال بازخوانی…': 'در حال بازخوانی…',
  'بازخوانی': 'بازخوانی',
  'در حال خواندن ایجنت‌ها…': 'در حال خواندن ایجنت‌ها…',
  'هنوز ایجنتی ساخته نشده است.': 'هنوز ایجنتی ساخته نشده است.',
  'فایل تنظیمات: {path}': 'فایل تنظیمات: {path}',
  'حذف ایجنت': 'حذف ایجنت',
  'حذف قطعی': 'حذف قطعی',
  'ایجنت «{name}» و پریست آن حذف می‌شود.': 'ایجنت «{name}» و پریست آن حذف می‌شود.',
  'ایجنت اعمال شد ({changes}).': 'ایجنت اعمال شد ({changes}).',
  'بدون تغییر': 'بدون تغییر',
  'انتخاب ایجنت این گفتگو': 'انتخاب ایجنت این گفتگو',
  'انتخاب ایجنت این گفتگو — این گفتگو شروع شده؛ ترکیب (دستورالعمل/مهارت/MCP) قفل است اما مدل و دسترسی اعمال می‌شود.': 'انتخاب ایجنت این گفتگو — این گفتگو شروع شده؛ ترکیب (دستورالعمل/مهارت/MCP) قفل است اما مدل و دسترسی اعمال می‌شود.',
  'انتخاب ایجنت': 'انتخاب ایجنت',
  'ایجنت پیش‌فرض': 'ایجنت پیش‌فرض',
  // ---- پیام‌های نیمهٔ Host (src/host/) ----
  'رهبر ارکست': 'رهبر ارکست',
  'رهبر پیش‌فرض: کار را به ساب‌ایجنت‌ها و تیم تقسیم می‌کند و نتیجهٔ نهایی را می‌سازد.': 'رهبر پیش‌فرض: کار را به ساب‌ایجنت‌ها و تیم تقسیم می‌کند و نتیجهٔ نهایی را می‌سازد.',
  'شناسهٔ ایجنت باید حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل sales-bot).': 'شناسهٔ ایجنت باید حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل sales-bot).',
  'دما باید عددی بین ۰ و ۲ باشد.': 'دما باید عددی بین ۰ و ۲ باشد.',
  'سقف توکن خروجی باید عددی درست و بزرگ‌تر از صفر باشد.': 'سقف توکن خروجی باید عددی درست و بزرگ‌تر از صفر باشد.',
  'ساب‌ایجنت داخلی (spawn)': 'ساب‌ایجنت داخلی (spawn)',
  'فورک همین گفتگو (fork)': 'فورک همین گفتگو (fork)',
  'Codex (زیرایجنت بیرونی)': 'Codex (زیرایجنت بیرونی)',
  'Claude Code (زیرایجنت بیرونی)': 'Claude Code (زیرایجنت بیرونی)',
  'ناشناخته': 'ناشناخته',
  'در این پروفایل نصب یا فعال نیست': 'در این پروفایل نصب یا فعال نیست',
  'با کلید API': 'با کلید API',
  'با ورود حساب': 'با ورود حساب',
  'در تنظیمات وارد نشده است': 'در تنظیمات وارد نشده است',
  'فایل ایجنت‌ها خوانده نشد: {error}': 'فایل ایجنت‌ها خوانده نشد: {error}',
  'ایجنت {name}': 'ایجنت {name}',
  'ویرایشگر تنظیمات در این پروفایل فعال نیست.': 'ویرایشگر تنظیمات در این پروفایل فعال نیست.',
  'ردیف agent-preset-registry پیدا نشد.': 'ردیف agent-preset-registry پیدا نشد.',
  'این گفتگو در حال حاضر فعال نیست.': 'این گفتگو در حال حاضر فعال نیست.',
  'انتخاب ایجنت ناموفق بود: {message}': 'انتخاب ایجنت ناموفق بود: {message}',
  'این گفتگو شروع شده و ترکیب آن (دستورالعمل، مهارت‌ها و MCP) قفل است؛ برای ترکیب کامل یک گفتگوی تازه با این ایجنت بسازید.': 'این گفتگو شروع شده و ترکیب آن (دستورالعمل، مهارت‌ها و MCP) قفل است؛ برای ترکیب کامل یک گفتگوی تازه با این ایجنت بسازید.',
  'حجم درخواست بیش از حد مجاز است.': 'حجم درخواست بیش از حد مجاز است.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'بدنهٔ درخواست JSON معتبر نیست.',
  'دسترسی به این سرویس مجاز نیست.': 'دسترسی به این سرویس مجاز نیست.',
  'ایجنتی با این شناسه از قبل وجود دارد.': 'ایجنتی با این شناسه از قبل وجود دارد.',
  'این ایجنت پیدا نشد.': 'این ایجنت پیدا نشد.',
  '{name} (کپی)': '{name} (کپی)',
  'شناسهٔ گفتگو ارسال نشده است.': 'شناسهٔ گفتگو ارسال نشده است.',
  'این مسیر وجود ندارد.': 'این مسیر وجود ندارد.',
  'خطای ناشناخته': 'خطای ناشناخته',
  'agents-studio: "رهبر ارکست" به‌عنوان ایجنت پیش‌فرض ثبت شد.': 'agents-studio: "رهبر ارکست" به‌عنوان ایجنت پیش‌فرض ثبت شد.',
  'دسترسی این ایجنت به این ابزار MCP مجاز نیست.': 'دسترسی این ایجنت به این ابزار MCP مجاز نیست.',
}

const AR_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.': 'تعذّرت قراءة استجابة الخادم؛ ربما انتهت جلستك. أعد تحميل الصفحة.',
  'خطای سرور ({status})': 'خطأ في الخادم ({status})',
  'بستن': 'إغلاق',
  'همهٔ مهارت‌ها (پیش‌فرض)': 'كل المهارات (افتراضي)',
  'فقط انتخاب‌شده‌ها': 'المحددة فقط',
  'انتخاب همه': 'تحديد الكل',
  'جست‌وجوی مهارت…': 'البحث في المهارات…',
  'بدون انتخاب، ایجنت به همهٔ مهارت‌های موجود دسترسی دارد.': 'بدون تحديد، يستطيع الوكيل استخدام كل المهارات المتاحة.',
  'فقط {count} مهارت انتخاب‌شده در اختیار این ایجنت قرار می‌گیرد (بقیه در ترکیب دیده نمی‌شوند).': 'تُتاح لهذا الوكيل {count} مهارة محددة فقط (البقية مخفية من التركيبة).',
  '{count} ابزار': '{count} أداة',
  'هنوز ابزاری از این سرور ثبت نشده است.': 'لم تُسجَّل أي أداة من هذا الخادم بعد.',
  'هیچ سرور MCPی در این پروفایل تنظیم نشده است. از پنل «مدیریت اتصالات» یکی اضافه کنید.': 'لا يوجد أي خادم MCP مُهيَّأ في هذا الملف الشخصي. أضف واحدًا من لوحة «إدارة الاتصالات».',
  '{selected} از {total} ابزار MCP انتخاب شده است.': 'تم تحديد {selected} من {total} أداة MCP.',
  'همهٔ MCPها': 'كل خوادم MCP',
  'بدون MCP': 'بدون MCP',
  'ابزارهای انتخابی': 'الأدوات المحددة',
  'این ایجنت به همهٔ ابزارهای همهٔ سرورهای MCP دسترسی دارد.': 'يستطيع هذا الوكيل استخدام كل أدوات كل خوادم MCP.',
  'این ایجنت به هیچ ابزار MCPی دسترسی ندارد.': 'لا يستطيع هذا الوكيل الوصول إلى أي أداة MCP.',
  'ایجنت «{name}» ذخیره شد.': 'تم حفظ الوكيل «{name}».',
  'ویرایش ایجنت — {name}': 'تعديل الوكيل — {name}',
  'ایجنت تازه': 'وكيل جديد',
  'پریست: {preset}': 'الإعداد المسبق: {preset}',
  'شناسه با حروف کوچک انگلیسی و خط تیره': 'معرّف بأحرف إنجليزية صغيرة وشرطات',
  'انصراف': 'إلغاء',
  'در حال ذخیره…': 'جارٍ الحفظ…',
  'ذخیره': 'حفظ',
  'شناسه (انگلیسی، یکتا)': 'المعرّف (إنجليزي، فريد)',
  'نام نمایشی': 'الاسم المعروض',
  'دستیار فروش': 'مساعد المبيعات',
  'ایموجی (اختیاری)': 'الرمز التعبيري (اختياري)',
  'توضیح کوتاه': 'وصف قصير',
  'چه کاری انجام می‌دهد؟': 'ماذا يفعل؟',
  'دستورالعمل اختصاصی (System Prompt)': 'التعليمات المخصصة (System Prompt)',
  'قواعد کار، لحن پاسخ، محدودیت‌ها و معیار پذیرش را بنویسید.': 'اكتب قواعد العمل ونبرة الرد والقيود ومعايير القبول.',
  'هیچ سرویس مدلی در دسترس نیست. در «تنظیمات → مدل‌ها» یک ارائه‌دهنده اضافه یا فعال کنید تا این فهرست پر شود.': 'لا توجد أي خدمة نماذج متاحة. أضف مزوّدًا أو فعّله من «الإعدادات → النماذج» لملء هذه القائمة.',
  '(خطای سرویس‌ها: {details})': '(أخطاء الخدمات: {details})',
  'سرویس (Provider)': 'المزوّد (Provider)',
  '— پیش‌فرض نشست —': '— افتراضي الجلسة —',
  'مدل': 'النموذج',
  '— مدلی برای این سرویس نیست —': '— لا يوجد نموذج لهذه الخدمة —',
  '— پیش‌فرض سرویس —': '— افتراضي الخدمة —',
  'میزان استدلال': 'مستوى الاستدلال',
  '— پیش‌فرض مدل —': '— افتراضي النموذج —',
  'دما (Temperature) — خالی یعنی پیش‌فرض مدل': 'درجة الحرارة (Temperature) — فارغة تعني افتراضي النموذج',
  'پاک': 'مسح',
  '۰': '٠',
  '۰٫۷': '٠٫٧',
  '۱': '١',
  'سقف توکن خروجی (اختیاری)': 'الحد الأقصى لرموز الخرج (اختياري)',
  'دسترسی (پریست مجوز)': 'الصلاحيات (إعداد مسبق)',
  '— پیش‌فرض پروفایل —': '— افتراضي الملف الشخصي —',
  'نقش': 'الدور',
  'رهبر تیم: ابزارهای ساب‌ایجنت، ورک‌فلو و تیم را داشته باشد': 'قائد الفريق: أن يملك أدوات الوكلاء الفرعيين وسير العمل والفريق',
  'مهارت‌های مجاز': 'المهارات المسموحة',
  'دسترسی MCP': 'الوصول إلى MCP',
  'پیش‌فرض نشست': 'افتراضي الجلسة',
  'مدل:': 'النموذج:',
  'دما: {value}': 'درجة الحرارة: {value}',
  'پیش‌فرض مدل': 'افتراضي النموذج',
  'مهارت‌ها: همه': 'المهارات: الكل',
  'مهارت‌ها: {count} مورد': 'المهارات: {count}',
  'MCP: همه': 'MCP: الكل',
  'MCP: بدون دسترسی': 'MCP: بلا وصول',
  'MCP: {count} ابزار انتخابی': 'MCP: {count} أداة محددة',
  'دسترسی: {name}': 'الصلاحيات: {name}',
  'ویرایش': 'تعديل',
  'کپی': 'نسخ',
  'پیش‌فرض کن': 'اجعله افتراضيًا',
  'حذف': 'حذف',
  'پیش‌فرض': 'افتراضي',
  'رهبر تیم': 'قائد الفريق',
  'ساختهٔ سیستم': 'مبنيّ في النظام',
  'بدون توضیح': 'بلا وصف',
  'ایجنت «{name}» حذف شد.': 'تم حذف الوكيل «{name}».',
  'کپی ساخته شد: {id}': 'تم إنشاء نسخة: {id}',
  '«{name}» ایجنت پیش‌فرض گفتگوهای تازه شد.': '«{name}» أصبح الوكيل الافتراضي للمحادثات الجديدة.',
  'مدیریت ایجنت‌ها': 'إدارة الوكلاء',
  'برای هر کار یک ایجنت بسازید: دستورالعمل اختصاصی، سرویس و مدل، دما، دسترسی، مهارت‌ها و ابزارهای MCP. سپس در نوار ورودی هر گفتگو آن را انتخاب کنید.': 'أنشئ وكيلًا لكل مهمة: تعليمات مخصصة، ومزوّد ونموذج، ودرجة حرارة، وصلاحيات، ومهارات، وأدوات MCP. ثم اختره من شريط الإدخال في أي محادثة.',
  'در حال بازخوانی…': 'جارٍ إعادة القراءة…',
  'بازخوانی': 'إعادة القراءة',
  'در حال خواندن ایجنت‌ها…': 'جارٍ تحميل الوكلاء…',
  'هنوز ایجنتی ساخته نشده است.': 'لم يُنشأ أي وكيل بعد.',
  'فایل تنظیمات: {path}': 'ملف الإعدادات: {path}',
  'حذف ایجنت': 'حذف الوكيل',
  'حذف قطعی': 'حذف نهائي',
  'ایجنت «{name}» و پریست آن حذف می‌شود.': 'سيُحذف الوكيل «{name}» وإعداده المسبق.',
  'ایجنت اعمال شد ({changes}).': 'تم تطبيق الوكيل ({changes}).',
  'بدون تغییر': 'بدون تغيير',
  'انتخاب ایجنت این گفتگو': 'اختيار وكيل هذه المحادثة',
  'انتخاب ایجنت این گفتگو — این گفتگو شروع شده؛ ترکیب (دستورالعمل/مهارت/MCP) قفل است اما مدل و دسترسی اعمال می‌شود.': 'اختيار وكيل هذه المحادثة — بدأت هذه المحادثة؛ التركيبة (التعليمات/المهارات/MCP) مقفلة، لكن النموذج والصلاحيات تُطبَّق.',
  'انتخاب ایجنت': 'اختيار الوكيل',
  'ایجنت پیش‌فرض': 'الوكيل الافتراضي',
  // ---- پیام‌های نیمهٔ Host (src/host/) ----
  'رهبر ارکست': 'قائد الأوركسترا',
  'رهبر پیش‌فرض: کار را به ساب‌ایجنت‌ها و تیم تقسیم می‌کند و نتیجهٔ نهایی را می‌سازد.': 'القائد الافتراضي: يوزّع العمل على الوكلاء الفرعيين والفريق ثم يبني النتيجة النهائية.',
  'شناسهٔ ایجنت باید حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل sales-bot).': 'يجب أن يتكوّن معرّف الوكيل من أحرف إنجليزية صغيرة وأرقام وشرطات (مثل sales-bot).',
  'دما باید عددی بین ۰ و ۲ باشد.': 'يجب أن تكون درجة الحرارة رقمًا بين ٠ و٢.',
  'سقف توکن خروجی باید عددی درست و بزرگ‌تر از صفر باشد.': 'يجب أن يكون الحد الأقصى لرموز الخرج عددًا صحيحًا أكبر من صفر.',
  'ساب‌ایجنت داخلی (spawn)': 'وكيل فرعي داخلي (spawn)',
  'فورک همین گفتگو (fork)': 'تفرّع من هذه المحادثة (fork)',
  'Codex (زیرایجنت بیرونی)': 'Codex (وكيل فرعي خارجي)',
  'Claude Code (زیرایجنت بیرونی)': 'Claude Code (وكيل فرعي خارجي)',
  'ناشناخته': 'غير معروف',
  'در این پروفایل نصب یا فعال نیست': 'غير مثبّت أو غير مفعّل في هذا الملف الشخصي',
  'با کلید API': 'بمفتاح API',
  'با ورود حساب': 'بتسجيل الدخول إلى حساب',
  'در تنظیمات وارد نشده است': 'لم يتم تسجيل الدخول من الإعدادات',
  'فایل ایجنت‌ها خوانده نشد: {error}': 'تعذّرت قراءة ملف الوكلاء: {error}',
  'ایجنت {name}': 'الوكيل {name}',
  'ویرایشگر تنظیمات در این پروفایل فعال نیست.': 'محرّر الإعدادات غير مفعّل في هذا الملف الشخصي.',
  'ردیف agent-preset-registry پیدا نشد.': 'لم يُعثر على صف agent-preset-registry.',
  'این گفتگو در حال حاضر فعال نیست.': 'هذه المحادثة غير نشطة حاليًا.',
  'انتخاب ایجنت ناموفق بود: {message}': 'فشل تطبيق الوكيل: {message}',
  'این گفتگو شروع شده و ترکیب آن (دستورالعمل، مهارت‌ها و MCP) قفل است؛ برای ترکیب کامل یک گفتگوی تازه با این ایجنت بسازید.': 'بدأت هذه المحادثة وتركيبتها (التعليمات والمهارات وMCP) مقفلة؛ أنشئ محادثة جديدة مع هذا الوكيل للحصول على التركيبة الكاملة.',
  'حجم درخواست بیش از حد مجاز است.': 'حجم الطلب يتجاوز الحد المسموح.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'جسم الطلب ليس JSON صالحًا.',
  'دسترسی به این سرویس مجاز نیست.': 'الوصول إلى هذه الخدمة غير مسموح.',
  'ایجنتی با این شناسه از قبل وجود دارد.': 'يوجد وكيل بهذا المعرّف مسبقًا.',
  'این ایجنت پیدا نشد.': 'لم يُعثر على هذا الوكيل.',
  '{name} (کپی)': '{name} (نسخة)',
  'شناسهٔ گفتگو ارسال نشده است.': 'لم يُرسَل معرّف المحادثة.',
  'این مسیر وجود ندارد.': 'هذا المسار غير موجود.',
  'خطای ناشناخته': 'خطأ غير معروف',
  'agents-studio: "رهبر ارکست" به‌عنوان ایجنت پیش‌فرض ثبت شد.': 'agents-studio: سُجِّل "قائد الأوركسترا" كالوكيل الافتراضي.',
  'دسترسی این ایجنت به این ابزار MCP مجاز نیست.': 'لا يُسمح لهذا الوكيل باستخدام أداة MCP هذه.',
}
// ---- end of dict.js ----
const h = React.createElement
const PANEL_ID = 'agents'
const STYLE_ID = 'dsh-agents-studio-style'

/** namespace دیکشنری این پلاگین در سرویس locale. */
const NS = 'agentsStudio'
/** تابع ترجمه؛ تا اجرای apply به همان کلید برمی‌گردد. */
let t = (key) => key

/**
 * پیام‌های نیمهٔ Host که بخش متغیر دارند: پیشوند فارسی → کلید دیکشنری با جای‌نگهدار.
 * نیمهٔ Host سرویس locale ندارد، پس متن فارسی می‌فرستد و اینجا ترجمه می‌شود.
 */
const HOST_TEMPLATES = [
  ['فایل ایجنت‌ها خوانده نشد: ', 'فایل ایجنت‌ها خوانده نشد: {error}'],
  ['انتخاب ایجنت ناموفق بود: ', 'انتخاب ایجنت ناموفق بود: {message}'],
]

/** ترجمهٔ پیامی که از Host رسیده است (کلید دقیق، وگرنه الگوی جای‌نگهداردار). */
function tHost(message) {
  if (typeof message !== 'string' || message === '') return message
  const exact = t(message)
  if (exact !== message) return exact
  for (const [prefix, key] of HOST_TEMPLATES) {
    if (!message.startsWith(prefix)) continue
    const template = t(key)
    if (template === key) return message
    const value = message.slice(prefix.length)
    return template.replace('{error}', value).replace('{message}', value)
  }
  return message
}

const CSS = `
.ag-root{
  --ag-bg:#fafafa;--ag-surface:#ffffff;--ag-surface-2:#f1f2f5;--ag-overlay:#ffffff;--ag-code:#f6f7f9;
  --ag-border:rgba(15,17,21,.14);--ag-border-2:rgba(15,17,21,.26);
  --ag-text:#15171c;--ag-muted:#5d6272;--ag-faint:#878c9a;
  --ag-accent:#3b6ef5;--ag-accent-fg:#ffffff;--ag-danger:#d92d20;--ag-success:#067647;--ag-warn:#b54708;
  color-scheme:light;height:100%;overflow:auto;direction:rtl;background:var(--ag-bg);color:var(--ag-text);
  font-family:"Vazirmatn","IRANSans","Segoe UI",system-ui,sans-serif;padding:22px 26px 60px}
body[data-ds-dark-theme] .ag-root,html[data-ds-dark-theme] .ag-root,html[data-theme="dark"] .ag-root{
  --ag-bg:#151517;--ag-surface:#1e1e22;--ag-surface-2:#26262c;--ag-overlay:#1c1c21;--ag-code:#121214;
  --ag-border:rgba(255,255,255,.12);--ag-border-2:rgba(255,255,255,.22);
  --ag-text:#e9e9ec;--ag-muted:#b6b6c0;--ag-faint:#7c7c88;
  --ag-accent:#4f7cff;--ag-accent-fg:#ffffff;--ag-danger:#ff7a7a;--ag-success:#4ade80;--ag-warn:#fbbf24;
  color-scheme:dark}
.ag-wrap{max-width:1180px;margin:0 auto}
.ag-head{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.ag-title{font-size:20px;font-weight:700;margin:0 0 4px}
.ag-sub{margin:0;font-size:12.5px;color:var(--ag-muted);line-height:1.9}
.ag-head-actions{margin-inline-start:auto;display:flex;gap:8px;align-items:center}
.ag-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--ag-border);background:var(--ag-surface);color:var(--ag-text);border-radius:10px;padding:8px 13px;font-size:12.5px;font-family:inherit;cursor:pointer;transition:background .15s,border-color .15s;white-space:nowrap}
.ag-btn:hover{background:var(--ag-surface-2);border-color:var(--ag-border-2)}
.ag-btn:disabled{opacity:.5;cursor:not-allowed}
.ag-btn--primary{background:var(--ag-accent);border-color:transparent;color:var(--ag-accent-fg);font-weight:600}
.ag-btn--primary:hover{background:var(--ag-accent);filter:brightness(1.1)}
.ag-btn--danger{color:var(--ag-danger);border-color:color-mix(in srgb,var(--ag-danger) 45%,transparent)}
.ag-btn--ghost{background:transparent}
.ag-btn--sm{padding:5px 10px;font-size:11.5px;border-radius:8px}
.ag-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}
.ag-card{background:var(--ag-surface);border:1px solid var(--ag-border);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:9px}
.ag-card:hover{border-color:var(--ag-border-2)}
.ag-card-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-emoji{font-size:18px;line-height:1}
.ag-name{font-size:13.5px;font-weight:700}
.ag-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;direction:ltr;color:var(--ag-faint)}
.ag-badge{font-size:10.5px;padding:2px 8px;border-radius:999px;border:1px solid var(--ag-border);color:var(--ag-muted);white-space:nowrap}
.ag-badge--on{color:var(--ag-accent);border-color:color-mix(in srgb,var(--ag-accent) 45%,transparent)}
.ag-badge--ok{color:var(--ag-success);border-color:color-mix(in srgb,var(--ag-success) 45%,transparent)}
.ag-badge--warn{color:var(--ag-warn);border-color:color-mix(in srgb,var(--ag-warn) 45%,transparent)}
.ag-desc{font-size:12.5px;line-height:1.8;color:var(--ag-muted);margin:0;min-height:36px}
.ag-facts{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--ag-muted)}
.ag-fact code{font-family:ui-monospace,monospace;direction:ltr;unicode-bidi:isolate;color:var(--ag-text)}
.ag-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:4px}
.ag-empty{text-align:center;padding:56px 20px;color:var(--ag-muted);font-size:13px;border:1px dashed var(--ag-border);border-radius:14px}
.ag-error{background:color-mix(in srgb,var(--ag-danger) 12%,transparent);border:1px solid color-mix(in srgb,var(--ag-danger) 45%,transparent);color:var(--ag-danger);padding:10px 12px;border-radius:10px;font-size:12px;line-height:1.9}
.ag-loading{padding:40px;text-align:center;color:var(--ag-muted);font-size:12.5px}
.ag-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px;z-index:70;direction:rtl}
.ag-modal{background:var(--ag-overlay);border:1px solid var(--ag-border-2);border-radius:16px;width:min(880px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.5);overflow:hidden}
.ag-modal--sm{width:min(470px,100%)}
.ag-modal-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--ag-border)}
.ag-modal-title{font-size:14px;font-weight:700;margin:0}
.ag-modal-body{padding:18px 20px 20px;overflow:auto;display:flex;flex-direction:column;gap:16px}
.ag-modal-foot{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--ag-border);justify-content:flex-end}
.ag-field{display:flex;flex-direction:column;gap:7px;min-width:0}
.ag-label{font-size:12px;color:var(--ag-muted);line-height:1.9;display:block}
.ag-hint{font-size:11.5px;color:var(--ag-faint);line-height:1.9;margin:0}
.ag-input,.ag-select,.ag-area{background:var(--ag-code);border:1px solid var(--ag-border);border-radius:10px;padding:9px 12px;color:var(--ag-text);font-family:inherit;font-size:12.5px;outline:none;width:100%;box-sizing:border-box;max-width:100%}
.ag-input:focus,.ag-select:focus,.ag-area:focus{border-color:var(--ag-accent)}
.ag-input--ltr{direction:ltr;text-align:left;font-family:ui-monospace,monospace}
.ag-area{min-height:140px;resize:vertical;line-height:1.9}
.ag-area--code{direction:ltr;text-align:left;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px}
.ag-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px;align-items:start}
.ag-row--3{grid-template-columns:repeat(3,minmax(0,1fr))}
.ag-chips{display:flex;gap:6px;flex-wrap:wrap}
.ag-chip{border:1px solid var(--ag-border);background:transparent;color:var(--ag-muted);border-radius:999px;padding:5px 11px;font-size:11.5px;font-family:inherit;cursor:pointer}
.ag-chip[data-on="1"]{background:color-mix(in srgb,var(--ag-accent) 18%,transparent);border-color:color-mix(in srgb,var(--ag-accent) 55%,transparent);color:var(--ag-text)}
.ag-pick{border:1px solid var(--ag-border);border-radius:12px;background:var(--ag-code);max-height:230px;overflow:auto;padding:8px}
.ag-pick-row{display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-radius:8px;cursor:pointer}
.ag-pick-row:hover{background:var(--ag-surface-2)}
.ag-pick-row input{margin-top:3px;accent-color:var(--ag-accent)}
.ag-pick-name{font-family:ui-monospace,monospace;font-size:11.5px;direction:ltr;unicode-bidi:isolate}
.ag-pick-desc{font-size:11px;color:var(--ag-muted);line-height:1.7}
.ag-server{border:1px solid var(--ag-border);border-radius:10px;padding:10px 12px;margin-bottom:8px;background:var(--ag-surface)}
.ag-server-head{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;line-height:1.9;cursor:pointer;flex-wrap:wrap}
.ag-server-head input{flex:none;accent-color:var(--ag-accent)}
.ag-tools{display:flex;flex-direction:column;gap:5px;margin-top:8px;padding-inline-start:22px}
.ag-range{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-range input[type=range]{flex:1;min-width:130px;accent-color:var(--ag-accent)}
.ag-range b{font-family:ui-monospace,monospace;font-size:12px;min-width:44px;text-align:center}
.ag-toggle{display:flex;align-items:flex-start;gap:8px;font-size:12.5px;line-height:1.95;cursor:pointer}
.ag-toggle input{width:16px;height:16px;flex:none;margin-top:3px;accent-color:var(--ag-accent)}
.ag-toast{position:fixed;inset-block-end:22px;inset-inline-start:50%;transform:translateX(-50%);background:var(--ag-overlay);border:1px solid var(--ag-border-2);color:var(--ag-text);padding:10px 18px;border-radius:14px;font-size:12.5px;z-index:90;box-shadow:0 10px 30px rgba(0,0,0,.45);max-width:min(680px,90vw);line-height:1.9;text-align:center}
.ag-toast[data-kind="error"]{border-color:color-mix(in srgb,var(--ag-danger) 60%,transparent);color:var(--ag-danger)}
.ag-toast[data-kind="warn"]{border-color:color-mix(in srgb,var(--ag-warn) 60%,transparent);color:var(--ag-warn)}
.ag-picker{display:flex;align-items:center;gap:6px;max-width:min(280px,42vw)}
.ag-picker select{background:var(--ag-code,#1e1e22);border:1px solid var(--ag-border,rgba(255,255,255,.12));color:var(--ag-text,#e9e9ec);border-radius:9px;padding:6px 8px;font-size:11.5px;font-family:inherit;max-width:190px;outline:none}
.ag-picker-dot{width:7px;height:7px;border-radius:50%;background:var(--ag-accent,#4f7cff);flex:none}
@media (max-width:760px){.ag-row,.ag-row--3{grid-template-columns:1fr}}
@media (max-width:720px){.ag-root{padding:16px 14px 50px}.ag-grid{grid-template-columns:1fr}.ag-row,.ag-row--3{grid-template-columns:1fr}.ag-head-actions{width:100%;margin-inline-start:0}}
`

function ensureStyle() {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID) !== null) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.setAttribute('data-plugin', 'dsh-agents-studio')
  el.textContent = CSS
  document.head.append(el)
}

function apiUrl(path) {
  return new URL(`agents-studio/api/${path}`, document.baseURI).href
}

async function api(path, options) {
  const settings = options ?? {}
  const init = { credentials: 'same-origin', method: settings.method ?? 'GET' }
  if (settings.body !== undefined) {
    init.body = settings.body
    init.headers = { 'content-type': 'application/json' }
  }
  const response = await fetch(apiUrl(path), init)
  const text = await response.text()
  let payload = {}
  try {
    payload = text === '' ? {} : JSON.parse(text)
  } catch {
    throw new Error(t('پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.'))
  }
  if (!response.ok) throw new Error(payload.error || t('خطای سرور ({status})').replace('{status}', String(response.status)))
  return payload
}

/** خواندن وضعیت ایجنت‌ها با حافظهٔ کوتاه‌مدت برای گزینشگر داخل چت. */
const stateCache = { at: 0, value: null, pending: null }
async function loadState(force) {
  const now = Date.now()
  if (force !== true && stateCache.value !== null && now - stateCache.at < 5000) return stateCache.value
  if (stateCache.pending !== null) return stateCache.pending
  stateCache.pending = api('state').then(value => {
    stateCache.value = value
    stateCache.at = Date.now()
    stateCache.pending = null
    return value
  }).catch(error => {
    stateCache.pending = null
    throw error
  })
  return stateCache.pending
}
function invalidateState() {
  stateCache.value = null
  stateCache.at = 0
}

const ICONS = {
  robot: ['M12 3v3', 'M6 8h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z', 'M9 13h.01M15 13h.01'],
  plus: ['M12 5v14M5 12h14'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 5v6h-6'],
  edit: ['M4 20h4l10-10-4-4L4 16z', 'M13.5 6.5l4 4'],
  trash: ['M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13'],
  copy: ['M9 9h10v10H9z', 'M5 15V5h10'],
  star: ['M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6L12 16.8 6.6 19.6l1.2-6L3.3 9.4l6.1-.8z'],
  close: ['M6 6l12 12M18 6L6 18'],
  lock: ['M6 11h12v9H6z', 'M9 11V8a3 3 0 0 1 6 0v3'],
}

function Icon({ name, size }) {
  const paths = ICONS[name] ?? []
  return h('svg', {
    width: size ?? 16, height: size ?? 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
  }, paths.map((d, index) => h('path', { key: index, d })))
}

function Modal({ title, subtitle, onClose, children, footer, small }) {
  useEffect(() => {
    const onKey = event => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return h('div', { className: 'ag-overlay', onMouseDown: event => { if (event.target === event.currentTarget) onClose() } },
    h('div', { className: `ag-modal${small === true ? ' ag-modal--sm' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { className: 'ag-modal-head' },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('h3', { className: 'ag-modal-title' }, title),
          subtitle ? h('div', { className: 'ag-faint', style: { fontSize: 11, color: 'var(--ag-faint)' } }, subtitle) : null),
        h('button', { type: 'button', className: 'ag-btn ag-btn--ghost ag-btn--sm', onClick: onClose, 'aria-label': t('بستن') }, h(Icon, { name: 'close', size: 14 }))),
      h('div', { className: 'ag-modal-body' }, children),
      footer ? h('div', { className: 'ag-modal-foot' }, footer) : null))
}

/** فهرست انتخاب چندگانهٔ مهارت‌ها. */
function SkillPicker({ skills, selected, onChange }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle === '') return skills
    return skills.filter(skill => `${skill.name} ${skill.description}`.toLowerCase().includes(needle))
  }, [skills, query])
  const toggle = name => {
    const next = selected.includes(name) ? selected.filter(value => value !== name) : [...selected, name]
    onChange(next)
  }
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
    h('div', { className: 'ag-chips' },
      h('button', { type: 'button', className: 'ag-chip', 'data-on': selected.length === 0 ? '1' : '0', onClick: () => onChange([]) }, t('همهٔ مهارت‌ها (پیش‌فرض)')),
      h('button', { type: 'button', className: 'ag-chip', 'data-on': selected.length > 0 ? '1' : '0', onClick: () => onChange(selected.length > 0 ? selected : skills.slice(0, 1).map(skill => skill.name)) }, t('فقط انتخاب‌شده‌ها')),
      h('button', { type: 'button', className: 'ag-chip', onClick: () => onChange(skills.map(skill => skill.name)) }, t('انتخاب همه'))),
    h('input', { className: 'ag-input', placeholder: t('جست‌وجوی مهارت…'), value: query, onChange: event => setQuery(event.target.value) }),
    h('div', { className: 'ag-pick' }, filtered.map(skill => h('label', { className: 'ag-pick-row', key: skill.name },
      h('input', { type: 'checkbox', checked: selected.includes(skill.name), onChange: () => toggle(skill.name) }),
      h('span', null,
        h('span', { className: 'ag-pick-name' }, skill.name),
        skill.description !== '' ? h('div', { className: 'ag-pick-desc' }, skill.description.slice(0, 140)) : null)))),
    h('p', { className: 'ag-hint' }, selected.length === 0
      ? t('بدون انتخاب، ایجنت به همهٔ مهارت‌های موجود دسترسی دارد.')
      : t('فقط {count} مهارت انتخاب‌شده در اختیار این ایجنت قرار می‌گیرد (بقیه در ترکیب دیده نمی‌شوند).').replace('{count}', String(selected.length))))
}

/** انتخاب ابزارهای MCP. */
function McpPicker({ mcp, mode, tools, onMode, onTools }) {
  const allTools = useMemo(() => mcp.flatMap(server => server.tools), [mcp])
  const toggleTool = name => {
    onTools(tools.includes(name) ? tools.filter(value => value !== name) : [...tools, name])
  }
  const toggleServer = server => {
    const names = server.tools
    const allOn = names.length > 0 && names.every(name => tools.includes(name))
    const next = allOn ? tools.filter(name => !names.includes(name)) : [...new Set([...tools, ...names])]
    onTools(next)
  }
  const serverRows = mcp.map(server => {
    const allOn = server.tools.length > 0 && server.tools.every(name => tools.includes(name))
    const toolRows = server.tools.map(name => h('label', { className: 'ag-toggle', key: name },
      h('input', { type: 'checkbox', checked: tools.includes(name), onChange: () => toggleTool(name) }),
      h('span', { className: 'ag-pick-name' }, name)))
    return h('div', { className: 'ag-server', key: server.server },
      h('label', { className: 'ag-server-head' },
        h('input', { type: 'checkbox', checked: allOn, onChange: () => toggleServer(server) }),
        h('span', { className: 'ag-pick-name' }, server.server),
        h('span', { className: 'ag-badge' }, t('{count} ابزار').replace('{count}', String(server.tools.length)))),
      server.tools.length === 0
        ? h('p', { className: 'ag-hint', style: { paddingInlineStart: 22 } }, t('هنوز ابزاری از این سرور ثبت نشده است.'))
        : h('div', { className: 'ag-tools' }, toolRows))
  })

  const selectedPane = h('div', null,
    mcp.length === 0
      ? h('p', { className: 'ag-hint' }, t('هیچ سرور MCPی در این پروفایل تنظیم نشده است. از پنل «مدیریت اتصالات» یکی اضافه کنید.'))
      : serverRows,
    h('p', { className: 'ag-hint' }, t('{selected} از {total} ابزار MCP انتخاب شده است.').replace('{selected}', String(tools.length)).replace('{total}', String(allTools.length))))

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
    h('div', { className: 'ag-chips' },
      h('button', { type: 'button', className: 'ag-chip', 'data-on': mode === 'all' ? '1' : '0', onClick: () => onMode('all') }, t('همهٔ MCPها')),
      h('button', { type: 'button', className: 'ag-chip', 'data-on': mode === 'none' ? '1' : '0', onClick: () => onMode('none') }, t('بدون MCP')),
      h('button', { type: 'button', className: 'ag-chip', 'data-on': mode === 'selected' ? '1' : '0', onClick: () => onMode('selected') }, t('ابزارهای انتخابی'))),
    mode === 'selected'
      ? selectedPane
      : h('p', { className: 'ag-hint' }, mode === 'all'
          ? t('این ایجنت به همهٔ ابزارهای همهٔ سرورهای MCP دسترسی دارد.')
          : t('این ایجنت به هیچ ابزار MCPی دسترسی ندارد.')),
  )
}

function AgentEditor({ agent, state, catalog, onClose, onSaved, notify }) {
  const [form, setForm] = useState(() => ({
    id: agent?.id ?? '',
    name: agent?.name ?? '',
    emoji: agent?.emoji ?? '',
    description: agent?.description ?? '',
    instructions: agent?.instructions ?? '',
    provider: agent?.provider ?? '',
    model: agent?.model ?? '',
    reasoningEffort: agent?.reasoningEffort ?? '',
    temperature: agent?.temperature ?? null,
    maxTokens: agent?.maxTokens ?? null,
    permissionPreset: agent?.permissionPreset ?? '',
    skills: agent?.skills ?? [],
    mcpMode: agent?.mcpMode ?? 'all',
    mcpTools: agent?.mcpTools ?? [],
    leader: agent?.leader === true,
    builtin: agent?.builtin === true,
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const editing = agent !== null && agent !== undefined
  const set = useCallback(patch => setForm(current => ({ ...current, ...patch })), [])

  const groups = catalog?.groups ?? []
  const models = useMemo(() => (groups.find(group => group.id === form.provider)?.models ?? []), [groups, form.provider])
  const efforts = useMemo(() => (models.find(model => model.id === form.model)?.reasoning?.efforts ?? []), [models, form.model])

  const save = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      await api('save', {
        method: 'POST',
        body: JSON.stringify({ original: editing ? agent.id : null, agent: form }),
      })
      invalidateState()
      notify(t('ایجنت «{name}» ذخیره شد.').replace('{name}', form.name || form.id))
      onSaved()
    } catch (caught) {
      setError(tHost(caught.message))
      setBusy(false)
    }
  }, [agent, editing, form, notify, onSaved])

  const temperatureValue = form.temperature === null || form.temperature === undefined ? '' : String(form.temperature)

  return h(Modal, {
    title: editing ? t('ویرایش ایجنت — {name}').replace('{name}', agent.name) : t('ایجنت تازه'),
    subtitle: editing ? t('پریست: {preset}').replace('{preset}', agent.presetId ?? '') : t('شناسه با حروف کوچک انگلیسی و خط تیره'),
    onClose,
    footer: [
      h('button', { key: 'cancel', type: 'button', className: 'ag-btn', onClick: onClose }, t('انصراف')),
      h('button', {
        key: 'save', type: 'button', className: 'ag-btn ag-btn--primary',
        onClick: () => void save(), disabled: busy || form.id.trim() === '' || form.name.trim() === '',
      }, busy ? t('در حال ذخیره…') : t('ذخیره')),
    ],
  },
    error === null ? null : h('div', { className: 'ag-error' }, error),
    h('div', { className: 'ag-row' },
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('شناسه (انگلیسی، یکتا)')),
        h('input', { className: 'ag-input ag-input--ltr', placeholder: 'sales-bot', value: form.id, disabled: editing && agent.builtin === true, onChange: event => set({ id: event.target.value }) })),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('نام نمایشی')),
        h('input', { className: 'ag-input', placeholder: t('دستیار فروش'), value: form.name, onChange: event => set({ name: event.target.value }) }))),
    h('div', { className: 'ag-row' },
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('ایموجی (اختیاری)')),
        h('input', { className: 'ag-input', placeholder: '🛍', value: form.emoji, onChange: event => set({ emoji: event.target.value }) })),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('توضیح کوتاه')),
        h('input', { className: 'ag-input', placeholder: t('چه کاری انجام می‌دهد؟'), value: form.description, onChange: event => set({ description: event.target.value }) }))),
    h('div', { className: 'ag-field' },
      h('label', { className: 'ag-label' }, t('دستورالعمل اختصاصی (System Prompt)')),
      h('textarea', {
        className: 'ag-area', value: form.instructions, spellCheck: false,
        placeholder: 'You are …\n\n' + t('قواعد کار، لحن پاسخ، محدودیت‌ها و معیار پذیرش را بنویسید.'),
        onChange: event => set({ instructions: event.target.value }),
      })),
    groups.length === 0
      ? h('div', { className: 'ag-hint', style: { color: 'var(--ag-warn, #b54708)' } },
          t('هیچ سرویس مدلی در دسترس نیست. در «تنظیمات → مدل‌ها» یک ارائه‌دهنده اضافه یا فعال کنید تا این فهرست پر شود.'),
          (catalog?.failures ?? []).length > 0
            ? ` ${t('(خطای سرویس‌ها: {details})').replace('{details}', (catalog.failures ?? []).map(item => `${item.name}: ${item.message}`).join(' · '))}`
            : '')
      : null,
    h('div', { className: 'ag-row--3 ag-row' },
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('سرویس (Provider)')),
        h('select', {
          className: 'ag-select', value: form.provider,
          onChange: event => set({ provider: event.target.value, model: '', reasoningEffort: '' }),
        },
          h('option', { value: '' }, t('— پیش‌فرض نشست —')),
          groups.map(group => h('option', { key: group.id, value: group.id }, group.name || group.id)))),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('مدل')),
        h('select', {
          className: 'ag-select', value: form.model, disabled: form.provider === '',
          onChange: event => set({ model: event.target.value, reasoningEffort: '' }),
        },
          h('option', { value: '' }, models.length === 0 ? t('— مدلی برای این سرویس نیست —') : t('— پیش‌فرض سرویس —')),
          models.map(model => h('option', { key: model.id, value: model.id }, model.name || model.id)))),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('میزان استدلال')),
        h('select', {
          className: 'ag-select', value: form.reasoningEffort, disabled: efforts.length === 0,
          onChange: event => set({ reasoningEffort: event.target.value }),
        },
          h('option', { value: '' }, t('— پیش‌فرض مدل —')),
          efforts.map(effort => h('option', { key: effort.id, value: effort.id }, effort.name || effort.id))))),
    h('div', { className: 'ag-row' },
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('دما (Temperature) — خالی یعنی پیش‌فرض مدل')),
        h('div', { className: 'ag-range' },
          h('input', {
            type: 'range', min: 0, max: 2, step: 0.05,
            value: temperatureValue === '' ? 0.7 : Number(temperatureValue),
            onChange: event => set({ temperature: Number(event.target.value) }),
          }),
          h('b', null, temperatureValue === '' ? '—' : Number(temperatureValue).toFixed(2)),
          h('button', { type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => set({ temperature: null }) }, t('پاک')),
          h('button', { type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => set({ temperature: 0 }) }, t('۰')),
          h('button', { type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => set({ temperature: 0.7 }) }, t('۰٫۷')),
          h('button', { type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => set({ temperature: 1 }) }, t('۱')))),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('سقف توکن خروجی (اختیاری)')),
        h('input', {
          className: 'ag-input ag-input--ltr', placeholder: '4096', value: form.maxTokens ?? '',
          onChange: event => set({ maxTokens: event.target.value === '' ? null : Number(event.target.value) }),
        }))),
    h('div', { className: 'ag-row' },
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('دسترسی (پریست مجوز)')),
        h('select', {
          className: 'ag-select', value: form.permissionPreset,
          onChange: event => set({ permissionPreset: event.target.value }),
        },
          h('option', { value: '' }, t('— پیش‌فرض پروفایل —')),
          (state?.permissionPresets ?? []).map(preset => h('option', { key: preset.name, value: preset.name },
            `${preset.name} (${preset.sandbox} / ${preset.approval})`)))),
      h('div', { className: 'ag-field' },
        h('label', { className: 'ag-label' }, t('نقش')),
        h('label', { className: 'ag-toggle' },
          h('input', { type: 'checkbox', checked: form.leader, onChange: event => set({ leader: event.target.checked }) }),
          t('رهبر تیم: ابزارهای ساب‌ایجنت، ورک‌فلو و تیم را داشته باشد')))),
    h('div', { className: 'ag-field' },
      h('label', { className: 'ag-label' }, t('مهارت‌های مجاز')),
      h(SkillPicker, { skills: state?.skills ?? [], selected: form.skills, onChange: skills => set({ skills }) })),
    h('div', { className: 'ag-field' },
      h('label', { className: 'ag-label' }, t('دسترسی MCP')),
      h(McpPicker, {
        mcp: state?.mcp ?? [], mode: form.mcpMode, tools: form.mcpTools,
        onMode: mode => set({ mcpMode: mode }), onTools: mcpTools => set({ mcpTools }),
      })),
  )
}

function AgentCard({ agent, onEdit, onDuplicate, onDelete, onDefault, isDefault, busy }) {
  const modelText = agent.provider !== '' && agent.model !== ''
    ? `${agent.provider}/${agent.model}${agent.reasoningEffort === '' ? '' : ` · ${agent.reasoningEffort}`}`
    : t('پیش‌فرض نشست')
  const facts = [
    h('div', { className: 'ag-fact', key: 'model' }, h('span', null, `${t('مدل:')} `, h('code', null, modelText))),
    h('div', { className: 'ag-fact', key: 'temp' }, h('span', null, t('دما: {value}').replace('{value}', String(agent.temperature === null || agent.temperature === undefined ? t('پیش‌فرض مدل') : agent.temperature)))),
    h('div', { className: 'ag-fact', key: 'skills' }, h('span', null, agent.skills.length === 0 ? t('مهارت‌ها: همه') : t('مهارت‌ها: {count} مورد').replace('{count}', String(agent.skills.length)))),
    h('div', { className: 'ag-fact', key: 'mcp' }, h('span', null, agent.mcpMode === 'all' ? t('MCP: همه') : agent.mcpMode === 'none' ? t('MCP: بدون دسترسی') : t('MCP: {count} ابزار انتخابی').replace('{count}', String(agent.mcpTools.length)))),
  ]
  if (agent.permissionPreset !== '') {
    facts.push(h('div', { className: 'ag-fact', key: 'perm' }, h('span', null, t('دسترسی: {name}').replace('{name}', agent.permissionPreset))))
  }

  const actions = [
    h('button', { key: 'edit', type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => onEdit(agent) }, h(Icon, { name: 'edit', size: 13 }), ' ' + t('ویرایش')),
    h('button', { key: 'copy', type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => onDuplicate(agent), disabled: busy }, h(Icon, { name: 'copy', size: 13 }), ' ' + t('کپی')),
  ]
  if (isDefault !== true) {
    actions.push(h('button', { key: 'default', type: 'button', className: 'ag-btn ag-btn--sm', onClick: () => onDefault(agent), disabled: busy }, h(Icon, { name: 'star', size: 13 }), ' ' + t('پیش‌فرض کن')))
  }
  if (agent.builtin !== true) {
    actions.push(h('button', { key: 'delete', type: 'button', className: 'ag-btn ag-btn--sm ag-btn--danger', onClick: () => onDelete(agent), disabled: busy }, h(Icon, { name: 'trash', size: 13 }), ' ' + t('حذف')))
  }

  return h('article', { className: 'ag-card' },
    h('div', { className: 'ag-card-top' },
      h('span', { className: 'ag-emoji' }, agent.emoji !== '' ? agent.emoji : h(Icon, { name: 'robot', size: 16 })),
      h('span', { className: 'ag-name' }, agent.name),
      h('span', { className: 'ag-id' }, agent.id),
      isDefault === true ? h('span', { className: 'ag-badge ag-badge--ok' }, t('پیش‌فرض')) : null,
      agent.leader === true ? h('span', { className: 'ag-badge ag-badge--on' }, t('رهبر تیم')) : null,
      agent.builtin === true ? h('span', { className: 'ag-badge' }, t('ساختهٔ سیستم')) : null),
    h('p', { className: 'ag-desc' }, agent.description !== '' ? agent.description : t('بدون توضیح')),
    h('div', { className: 'ag-facts' }, facts),
    h('div', { className: 'ag-actions' }, actions))
}

function AgentsStudio({ roster, loadCatalog }) {
  const [catalog, setCatalog] = useState({ groups: [], routableProviders: [], default: null, failures: [] })
  const [state, setState] = useState({ status: 'loading', error: null, data: null })
  const [editing, setEditing] = useState(undefined)
  const [confirm, setConfirm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const notify = useCallback((message, kind) => {
    setToast({ message, kind: kind ?? 'ok' })
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 4500)
  }, [])

  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current) }, [])

  const load = useCallback(async (force) => {
    setState(current => ({ ...current, status: current.data === null ? 'loading' : 'refreshing' }))
    try {
      const data = await loadState(force === true)
      setState({ status: 'ready', error: null, data })
      void roster?.load?.()
    } catch (error) {
      setState({ status: 'error', error: tHost(error.message), data: null })
    }
  }, [roster])

  useEffect(() => { void load(true) }, [load])

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const value = await loadCatalog()
        if (alive && value !== undefined && value !== null) setCatalog(value)
      } catch {
        /* کاتالوگ مدل در دسترس نیست */
      }
    })()
    return () => { alive = false }
  }, [loadCatalog])

  const defaultPreset = roster?.options?.find?.(option => option.isDefault)?.id
  const agents = state.data?.agents ?? []

  const remove = useCallback(async () => {
    if (confirm === null) return
    setBusy(true)
    try {
      await api('delete', { method: 'POST', body: JSON.stringify({ id: confirm.id }) })
      invalidateState()
      setConfirm(null)
      notify(t('ایجنت «{name}» حذف شد.').replace('{name}', confirm.name))
      await load(true)
    } catch (error) {
      setConfirm(null)
      notify(tHost(error.message), 'error')
    } finally {
      setBusy(false)
    }
  }, [confirm, load, notify])

  const duplicate = useCallback(async agent => {
    setBusy(true)
    try {
      const result = await api('duplicate', { method: 'POST', body: JSON.stringify({ id: agent.id }) })
      invalidateState()
      notify(t('کپی ساخته شد: {id}').replace('{id}', result.agent.id))
      await load(true)
    } catch (error) {
      notify(tHost(error.message), 'error')
    } finally {
      setBusy(false)
    }
  }, [load, notify])

  const makeDefault = useCallback(async agent => {
    setBusy(true)
    try {
      await api('default', { method: 'POST', body: JSON.stringify({ id: agent.id }) })
      notify(t('«{name}» ایجنت پیش‌فرض گفتگوهای تازه شد.').replace('{name}', agent.name))
      await load(true)
    } catch (error) {
      notify(tHost(error.message), 'error')
    } finally {
      setBusy(false)
    }
  }, [load, notify])

  return h('div', { className: 'ag-root', dir: 'rtl' },
    h('div', { className: 'ag-wrap' },
      h('header', { className: 'ag-head' },
        h('div', null,
          h('h1', { className: 'ag-title' }, t('مدیریت ایجنت‌ها')),
          h('p', { className: 'ag-sub' }, t('برای هر کار یک ایجنت بسازید: دستورالعمل اختصاصی، سرویس و مدل، دما، دسترسی، مهارت‌ها و ابزارهای MCP. سپس در نوار ورودی هر گفتگو آن را انتخاب کنید.'))),
        h('div', { className: 'ag-head-actions' },
          h('button', { type: 'button', className: 'ag-btn', onClick: () => void load(true), disabled: state.status === 'loading' || state.status === 'refreshing' },
            h(Icon, { name: 'refresh', size: 14 }), state.status === 'refreshing' ? ' ' + t('در حال بازخوانی…') : ' ' + t('بازخوانی')),
          h('button', { type: 'button', className: 'ag-btn ag-btn--primary', onClick: () => setEditing(null) }, h(Icon, { name: 'plus', size: 14 }), ' ' + t('ایجنت تازه')))),
      state.status === 'loading' ? h('div', { className: 'ag-loading' }, t('در حال خواندن ایجنت‌ها…')) : null,
      state.error === null ? null : h('div', { className: 'ag-error' }, state.error),
      state.data !== null && agents.length === 0
        ? h('div', { className: 'ag-empty' }, t('هنوز ایجنتی ساخته نشده است.'))
        : null,
      h('div', { className: 'ag-grid' }, agents.map(agent => h(AgentCard, {
        key: agent.id,
        agent,
        busy,
        isDefault: defaultPreset !== undefined && defaultPreset === agent.presetId,
        onEdit: setEditing,
        onDuplicate: duplicate,
        onDelete: setConfirm,
        onDefault: makeDefault,
      }))),
      h('p', { className: 'ag-hint', style: { marginTop: 16 } },
        t('فایل تنظیمات: {path}').replace('{path}', state.data?.storePath ?? '~/.dsh/agents-studio/agents.json'))),
    editing === undefined
      ? null
      : h(AgentEditor, {
          agent: editing,
          state: state.data,
          catalog,
          onClose: () => setEditing(undefined),
          onSaved: async () => { setEditing(undefined); await load(true) },
          notify,
        }),
    confirm === null ? null : h(Modal, {
      title: t('حذف ایجنت'), subtitle: confirm.name, small: true, onClose: () => setConfirm(null),
      footer: [
        h('button', { key: 'cancel', type: 'button', className: 'ag-btn', onClick: () => setConfirm(null) }, t('انصراف')),
        h('button', { key: 'delete', type: 'button', className: 'ag-btn ag-btn--danger', onClick: () => void remove() }, t('حذف قطعی')),
      ],
    }, h('p', { className: 'ag-hint', style: { fontSize: 12.5 } }, t('ایجنت «{name}» و پریست آن حذف می‌شود.').replace('{name}', confirm.name))),
    toast === null ? null : h('div', { className: 'ag-toast', 'data-kind': toast.kind }, toast.message))
}

/**
 * گزینشگر ایجنت داخل نوار ورودی هر گفتگو (کنار انتخاب مدل و دسترسی).
 * @param props - props استاندارد اسلات + face تزریقی این پلاگین.
 */
function AgentPicker({ sessionId, useSessions, listAgents, applyAgent, rosterLoad, t: slotT }) {
  const summary = useSessions(state => state.byId[sessionId])
  const presetId = typeof summary?.projectionValues?.agentPreset === 'string' ? summary.projectionValues.agentPreset : ''
  const blank = summary?.blank !== false
  const [agents, setAgents] = useState([])
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const data = await listAgents()
        if (alive) setAgents(data.agents ?? [])
      } catch {
        /* بی‌صدا */
      }
    })()
    return () => { alive = false }
  }, [listAgents])

  const selectedId = useMemo(() => {
    const match = agents.find(agent => agent.presetId === presetId)
    return match?.id ?? ''
  }, [agents, presetId])

  const apply = useCallback(async agentId => {
    if (agentId === '') return
    setBusy(true)
    setNotice(null)
    try {
      const result = await applyAgent(sessionId, agentId)
      await rosterLoad?.()
      if (result.locked === true) {
        setNotice({ kind: 'warn', text: tHost(result.lockedReason) })
      } else {
        setNotice({ kind: 'ok', text: t('ایجنت اعمال شد ({changes}).').replace('{changes}', (result.applied ?? []).join(' + ') || t('بدون تغییر')) })
      }
    } catch (error) {
      setNotice({ kind: 'error', text: tHost(error.message) })
    } finally {
      setBusy(false)
      setTimeout(() => setNotice(null), 7000)
    }
  }, [applyAgent, rosterLoad, sessionId])

  // توضیح «قفل بودن ترکیب» به‌جای آیکون قفل زرد، در tooltip همین گزینشگر می‌آید
  // تا نوار ورودی شلوغ نشود.
  const hint = blank
    ? t('انتخاب ایجنت این گفتگو')
    : t('انتخاب ایجنت این گفتگو — این گفتگو شروع شده؛ ترکیب (دستورالعمل/مهارت/MCP) قفل است اما مدل و دسترسی اعمال می‌شود.')
  return h('div', { className: 'ag-picker', title: notice === null ? hint : notice.text },
    h('span', { className: 'ag-picker-dot' }),
    h('select', {
      value: selectedId,
      disabled: busy || agents.length === 0,
      'aria-label': t('انتخاب ایجنت'),
      onChange: event => void apply(event.target.value),
    },
      h('option', { value: '' }, selectedId === '' && presetId !== '' ? presetId : t('ایجنت پیش‌فرض')),
      agents.map(agent => h('option', { key: agent.id, value: agent.id }, `${agent.emoji !== '' ? `${agent.emoji} ` : ''}${agent.name}`))))
}

function AgentsPanelIcon({ size }) {
  return h('span', { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size ?? 18, height: size ?? 18 } },
    h(Icon, { name: 'robot', size: size ?? 18 }))
}

const inject = ['slots', 'layout', 'remote', 'remote.agentPresets', 'remote.session', 'locale']

/**
 * ثبت پنل «مدیریت ایجنت‌ها» و گزینشگر ایجنت در نوار ورودی.
 * @param ctx - context پلاگین مرورگر.
 */
function apply(ctx) {
  ensureStyle()

  // فهرست پریست‌ها و کاتالوگ مدل‌ها برای رابط کاربری.
  const roster = {
    options: [],
    load: async () => {
      try {
        const result = await ctx.remote.agentPresets.list()
        roster.options = result?.presets ?? []
      } catch {
        /* بی‌صدا */
      }
    },
  }
  const loadCatalog = async () => {
    // اول از خود API همین پلاگین می‌خوانیم (مطمئن‌تر و بدون واسطهٔ Remote)،
    // و اگر جواب نداد به Remote نشست برمی‌گردیم.
    try {
      const local = await api('catalog')
      if (local !== null && Array.isArray(local.groups) && local.groups.length > 0) return local
    } catch {}
    try {
      const response = await ctx.remote.session.modelCatalog()
      // فراخوانی Remote نتیجهٔ { ok, value } می‌دهد؛ قبلاً خودِ پوشش به‌عنوان
      // کاتالوگ استفاده می‌شد و در نتیجه همیشه خالی بود.
      if (response !== null && typeof response === 'object' && 'ok' in response) {
        if (response.ok === false) {
          console.warn('agents-studio: model catalog failed', response.error)
          return { groups: [], routableProviders: [], default: null, failures: [] }
        }
        return response.value ?? { groups: [], routableProviders: [], default: null }
      }
      return response ?? { groups: [], routableProviders: [], default: null }
    } catch (error) {
      console.warn('agents-studio: model catalog threw', error)
      return { groups: [], routableProviders: [], default: null, failures: [] }
    }
  }
  ctx.effect(() => { void roster.load() }, 'agents-studio: initial reads')

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: PANEL_ID, order: 3, label: () => t('مدیریت ایجنت‌ها'),
  }, AgentsPanelIcon))

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: PANEL_ID,
    inject: () => ({ roster, loadCatalog }),
  }, AgentsStudio))

  ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
    name: 'conversation.input.left',
    id: 'agents-studio',
    order: 10,
    inject: () => ({
      listAgents: () => loadState(false),
      applyAgent: async (sessionId, agentId) => api('apply', { method: 'POST', body: JSON.stringify({ sessionId, agentId }) }),
      rosterLoad: () => roster.load(),
    }),
  }, AgentPicker))

  // ترجمه: دیکشنری سه‌زبانهٔ این پلاگین را در سرویس locale ثبت می‌کنیم.
  t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, 'en', EN_DICT), 'agentsStudio: en')
  ctx.effect(() => ctx.locale.register(NS, 'fa', FA_DICT), 'agentsStudio: fa')
  ctx.effect(() => ctx.locale.register(NS, 'ar', AR_DICT), 'agentsStudio: ar')
}

exports.AgentsStudio=AgentsStudio;
exports.AgentPicker=AgentPicker;
exports.inject=inject;
exports.apply=apply;
return module.exports}});