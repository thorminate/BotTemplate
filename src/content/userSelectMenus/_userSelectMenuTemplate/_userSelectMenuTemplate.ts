import { UserSelectMenuBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new UserSelectMenuBuilder()
    .setCustomId("_userSelectMenuTemplate") // Should always be the same as the filename
    .setPlaceholder("Template"),

  interactionType: InteractionTypes.UserSelectMenu,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template profileSelectMenu executed!",
    });
  },

  onError: (e, bot) => {
    bot.logger.error("ProfileSelectMenuTemplate", "Command Error", e);
  },
});
