import Interaction, { InteractionTypes } from "#core/interaction.js";
import { ApplicationCommandType, ContextMenuCommandBuilder } from "discord.js";

export default new Interaction({
  data: new ContextMenuCommandBuilder()
    .setType(ApplicationCommandType.User) // Should always use User
    .setName("Template"),

  type: InteractionTypes.UserContextMenu,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template user context menu executed!",
    });
  },

  onError(e, bot) {
    bot.logger.error("UserContextMenuTemplate", "Context Menu Error", e);
  },
});
