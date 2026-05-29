import Interaction, { InteractionTypes } from "#core/interaction.js";
import { ApplicationCommandType, ContextMenuCommandBuilder } from "discord.js";

export default new Interaction({
  data: new ContextMenuCommandBuilder()
    .setType(ApplicationCommandType.Message) // Should always use Message
    .setName("Agree!"),

  type: InteractionTypes.MessageContextMenu,
  ephemeral: true,
  passProfile: true,

  callback: async ({ context, profile }) => {
    const agree = profile.settings.agree++;

    await context.editReply({
      content: "No, bro i agree! " + agree,
    });
  },

  onError(e, bot) {
    bot.logger.error("MessageContextMenuTemplate", "Context Menu Error", e);
  },
});
