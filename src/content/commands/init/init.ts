import { SlashCommandBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder().setName("init").setDescription("Ping pong"),

  type: InteractionTypes.Command,
  ephemeral: true,

  callback: async ({ context, bot }) => {
    const profile = await bot.profiles.create(context.user);
    if (typeof profile === "string") return;

    await context.editReply({
      content: "Profile created! " + profile.id,
    });
  },

  onError: (e, bot) => {
    bot.logger.error("PingCommand", "Command Error", e);
  },
});
