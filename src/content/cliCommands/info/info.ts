import { blue, blueBright, redBright } from "ansis";
import CLICommand from "#core/cliCommand.js";
import { execSync } from "child_process";
import path from "path";

export default new CLICommand({
  name: "info",
  description: "Displays information about the Bot.",
  options: [],
  acceptsPrimaryArg: false,

  async execute({ bot }) {
    const deps = bot.packageJson.dependencies;
    const devDeps = bot.packageJson.devDependencies;
    bot.logger.info(
      "InfoCLICommand",
      `Bot ${bot.packageJson.version}`,

      blue`Version: ` + blueBright(bot.packageJson.version),
      blue`Git hash: ` +
        blueBright(execSync("git rev-parse --short HEAD").toString().trim()),
      blue`Installed at: ` +
        blueBright(path.join(import.meta.url, "..", "..", "..", "..").slice(8)),
      " ",
      redBright`Dependencies:`,
      "  Node.js: " + process.version,
      `  Discord.js: ${deps?.["discord.js"] || "N/A"}`,
      `  Mongoose: ${deps?.mongoose || "N/A"}`,
      `  Dotenvx: ${deps?.["@dotenvx/dotenvx"] || "N/A"}`,
      `  Ansis: ` + deps?.ansis || "N/A",
      `  TypeScript: ${deps?.typescript || "N/A"}`,
      `  Typegoose: ${deps?.["@typegoose/typegoose"] || "N/A"}`,
      `  Node Types: ${deps?.["@types/node"] || "N/A"}`,
      " ",
      blueBright`Dev Dependencies:`,
      `  ESLint: ${devDeps?.eslint || "N/A"}`,
      `  ESLint JS: ${devDeps?.["@eslint/js"] || "N/A"}`,
      `  TypeScript ESLint: ${devDeps?.["typescript-eslint"] || "N/A"}`,
      `  Globals: ${devDeps?.globals || "N/A"}`,
      " ",
    );
  },
});
