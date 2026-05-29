import Interaction, { InteractionTypes } from "#core/interaction.js";
import { ApplicationCommandType, ContextMenuCommandBuilder } from "discord.js";

export default new Interaction({
  data: new ContextMenuCommandBuilder()
    .setType(ApplicationCommandType.Message) // Should always use Message
    .setName("Template"),

  type: InteractionTypes.MessageContextMenu,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template message context menu executed!",
    });
  },

  onError(e, bot) {
    bot.logger.error("MessageContextMenuTemplate", "Context Menu Error", e);
  },
});
