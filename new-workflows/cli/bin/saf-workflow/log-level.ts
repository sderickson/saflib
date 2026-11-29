// Imported first by index.ts: the logger reads LOG_LEVEL when it loads.
// The CLI's own output is what matters (and `list --json` must be clean
// JSON on stdout), so startup info logs such as db connects stay quiet
// unless LOG_LEVEL asks for them.
process.env.LOG_LEVEL ??= "warn";
