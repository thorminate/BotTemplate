import Interaction, { InteractionTypes } from "#core/interaction.js";
import path from "path";
import url from "url";
import InteractionManager from "#manager/interactionManager.js";

type Button = Interaction<InteractionTypes.Button, boolean, boolean>;

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export default class ButtonManager extends InteractionManager<Button> {
  getKey(instance: Button): string {
    const key = instance.data.data.custom_id;
    if (!key) throw new Error("No custom_id found in button");
    return key;
  }

  folder(): string {
    return path.join(__dirname, "..", "content", "buttons");
  }
}
