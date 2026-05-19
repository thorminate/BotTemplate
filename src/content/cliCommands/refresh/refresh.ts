import { execSync } from "child_process";
import CLICommand from "#core/cliCommand.js";
import { rmSync } from "fs";

export default new CLICommand({
  name: "refresh",
  description: "Refreshes all caches and recompiles the Bot's source code.",
  options: [],
  acceptsPrimaryArg: false,
  execute: async ({ bot }) => {
    const log = bot.logger.for("RefreshCLICommand");
    log.info("Refreshing caches and recompiling...");

    rmSync("./dist", { recursive: true, force: true });
    try {
      execSync("tsc", { stdio: "inherit" });
    } catch (e) {
      log.error("Recompilation failed", e);
    }

    await bot.fullSave();

    await bot.refreshCaches();

    log.info("Done!");
  },
});
