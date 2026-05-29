import Interaction, { InteractionTypes } from "#core/interaction.js";
import path from "path";
import url from "url";
import InteractionManager from "#manager/interactionManager.js";

type SlashCommand = Interaction<InteractionTypes.Command, boolean, boolean>;

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export default class CommandManager extends InteractionManager<SlashCommand> {
  getKey(instance: SlashCommand): string {
    const key = instance.data.name;
    if (!key) throw new Error("No name found in command");
    return key;
  }

  folder(): string {
    return path.join(__dirname, "..", "content", "commands");
  }
}
