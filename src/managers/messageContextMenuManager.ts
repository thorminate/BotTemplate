import Interaction, { InteractionTypes } from "#core/interaction.js";
import path from "path";
import url from "url";
import InteractionManager from "#manager/interactionManager.js";

type MessageContextMenu = Interaction<
  InteractionTypes.MessageContextMenu,
  boolean,
  boolean
>;

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export default class MessageContextMenuManager extends InteractionManager<MessageContextMenu> {
  getKey(instance: MessageContextMenu): string {
    const key = instance.data.name;
    if (!key) throw new Error("No name found in messageContextMenu");
    return key;
  }

  folder(): string {
    return path.join(__dirname, "..", "content", "messageContextMenus");
  }
}
