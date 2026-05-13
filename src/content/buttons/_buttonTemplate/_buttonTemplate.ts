import { ButtonStyle } from "discord.js";
import Interaction, {
  CallbackButtonBuilder,
  InteractionTypes,
} from "#core/interaction.js";
import bot from "#~/index.js";

export default new Interaction({
  data: new CallbackButtonBuilder()
    .setCustomId("_buttonTemplate") // Should always be the same as the filename
    .setLabel("Template")
    .setStyle(ButtonStyle.Primary),

  interactionType: InteractionTypes.Button,
  ephemeral: true,
  acknowledge: true,
  passProfile: false,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template button executed!",
    });
  },

  onError: (e) => {
    bot.logger.error("ButtonTemplate", "Button Error", e);
  },
});
