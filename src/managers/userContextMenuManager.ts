import Interaction, { InteractionTypes } from "#core/interaction.js";
import path from "path";
import url from "url";
import InteractionManager from "#manager/interactionManager.js";

type UserContextMenu = Interaction<
  InteractionTypes.UserContextMenu,
  boolean,
  boolean
>;

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export default class UserContextMenuManager extends InteractionManager<UserContextMenu> {
  getKey(instance: UserContextMenu): string {
    const key = instance.data.name;
    if (!key) throw new Error("No name found in userContextMenu");
    return key;
  }

  folder(): string {
    return path.join(__dirname, "..", "content", "userContextMenus");
  }
}
