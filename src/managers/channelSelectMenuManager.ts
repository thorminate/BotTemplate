import Interaction, { InteractionTypes } from "#core/interaction.js";
import path from "path";
import url from "url";
import InteractionManager from "#manager/interactionManager.js";

type ChannelSelectMenu = Interaction<
  InteractionTypes.ChannelSelectMenu,
  boolean,
  boolean
>;

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export default class ChannelSelectMenuManager extends InteractionManager<ChannelSelectMenu> {
  getKey(instance: ChannelSelectMenu): string {
    const key = instance.data.data.custom_id;
    if (!key) throw new Error("No custom_id found in channelSelectMenu");
    return key;
  }

  folder(): string {
    return path.join(__dirname, "..", "content", "channelSelectMenus");
  }
}
