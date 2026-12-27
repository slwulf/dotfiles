import { Plugin } from "@opencode/plugin"
import { execFile } from "node:child_process"
import { readFile } from "node:fs/promises"
import { promisify } from "node:util"

const run = promisify(execFile)
const MAX_LINES = 200
const MAX_BYTES = 25_000

export default Plugin.define({
  id: "agent-memory",
  async setup(ctx) {
    const bin = `${process.env.HOME}/.agents/bin/agent-memory-dir`
    await ctx.session.hook("context", async (event) => {
      const { location } = await ctx.session.get({ sessionID: event.sessionID })
      const { stdout } = await run(bin, [], { cwd: location.directory })
      const text = await readFile(`${stdout.trim()}/MEMORY.md`, "utf8").catch(() => undefined)
      if (!text) return
      const body = text.split("\n").slice(0, MAX_LINES).join("\n").slice(0, MAX_BYTES)
      event.system.push({ type: "text", text: `# Project memory index (MEMORY.md)\n\n${body}` })
    })
  },
})

