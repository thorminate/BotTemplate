# Discord Bot Template

A modern, type-safe Discord bot framework built with **Discord.js**, **TypeScript**, and **MongoDB**. This template provides a sleek, fully extensible foundation for building scalable Discord bots with proper architecture and best practices.

---

## Features

- **Type-Safe**: Full TypeScript support with strict type checking
- **Modern Stack**: Discord.js v14, Node.js 25+, MongoDB with Mongoose
- **Modular Architecture**: Organized handlers for commands, events, buttons, modals, and select menus
- **Environment Security**: Built-in environment encryption with dotenvx
- **Monorepo Ready**: pnpm workspace support for multi-package projects
- **Developer Friendly**: ESLint, type checking, and hot reload support via Vite
- **Database Ready**: Mongoose models and Typegoose for type-safe database operations
- **Rich Interactions**: Support for commands, buttons, modals, and all Discord select menu types

---

## Quick Start

### Prerequisites

- **Node.js**: 25.2.1 (enforced via `engines.strict`)
- **pnpm**: 10.27.0 (required package manager)
- **MongoDB**: Local or cloud instance (e.g., MongoDB Atlas)
- **Vite Plus**: 0.1.21 (required for development and linting)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/thorminate/BotTemplate.git
   cd BotTemplate
   ```

2. Install dependencies:

   ```bash
   vp install
   ```

3. Start the bot:

   ```bash
   vpr dev
   ```

   > The environment variables will get initialized through the BotSetupWizard. You will be prompted to enter your bot credentials.

---

## Project Structure

```tree
src/
├── index.ts            # Main entry point
├── bot.ts              # Bot definition
├── config.ts           # Configuration management
├── content/            # Discord interactions (commands, buttons, modals, menus)
│   ├── commands/       # Slash commands
│   ├── buttons/        # Button interactions
│   ├── modals/         # Modal interactions
│   ├── cliCommands/    # CLI commands
│   └── *SelectMenus/   # Select menu handlers
├── events/             # Discord event listeners
├── handlers/           # Event and interaction handlers
├── managers/           # Business logic managers
├── models/             # Shapes and data models (not to be confused with Mongoose models)
│   ├── core/           # Core models, like bot config and interactions.
│   ├── profile/        # User profiles and per-user settings.
│   ├── cli/            # CLI tooling
│   └── manager/        # Manager tech
└── utils/              # Utility functions
```

---

## Usage

### Creating a Command

Create a new command in `src/content/commands/`:

```typescript
import { SlashCommandBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder().setName("ping").setDescription("Ping pong"),

  type: InteractionTypes.Command,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Pong!",
    });
  },

  onError: (e, bot) => {
    bot.logger.error("PingCommand", "Command Error", e);
  },
});
```

### Creating a Button Handler

Create a new button in `src/content/buttons/`:

```typescript
import { CallbackButtonBuilder } from "#core/interaction.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new CallbackButtonBuilder()
    .setCustomId("myButton")
    .setLabel("Click Me")
    .setPrimary(),

  type: InteractionTypes.Button,

  callback: async ({ context }) => {
    await context.reply("Button clicked!");
  },

  onError: async (error, bot) => {
    bot.logger.error("ButtonTemplate", "Button Error", error);
  },
});
```

### Creating a Modal Handler

Create a new modal in `src/content/modals/`:

```typescript
import {
  LabelBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new ModalBuilder()
    .setCustomId("myModal")
    .setTitle("My Modal")
    .addLabelComponents(
      new LabelBuilder()
        .setLabel("Input Area")
        .setTextInputComponent(
          new TextInputBuilder()
            .setCustomId("template")
            .setStyle(TextInputStyle.Short)
            .setRequired(true),
        ),
    ),

  type: InteractionTypes.Modal,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template modal executed!",
    });
  },

  onError: (e, bot) => {
    bot.logger.error("ModalTemplate", "Modal Error", e);
  },
});
```

### Creating an Event Handler

Create a new file in in `src/events/bot/clientReady/`:

```typescript
import { BotEvent } from "#core/botEvent.js";

export default new BotEvent<"clientReady">({
  async callback({ bot }) {
    bot.logger.info("BotReady", `Logged in as ${bot.user?.tag}`);
  },
});
```

---

## Available Scripts

**vite-plus** (`vp`) is used for pretty much everything:

```bash
# Build the project (compiles TypeScript)
vpr build

# Start dev pipeline, builds and runs the bot.
vpr dev

# Lint and format code
vp check --fix

# Encrypt environment variables
vpr encrypt

# Decrypt environment variables
vpr decrypt

# Start the bot directly from dist
vpr start
```

---

## Environment Encryption

This template includes dotenvx for secure environment variable management:

```bash
# Encrypt your .env file
vpr encrypt

# Decrypt for development
vpr decrypt
```

---

## Dependencies

### Core

- **discord.js** - Discord API client
- **mongoose** - MongoDB object modeling
- **typegoose** - TypeScript MongoDB models

### Build & Development

- **vite-plus** - Vite tasks, linting, formatting, etc.
- **TypeScript** - Type safety
- **rimraf** - Cross-platform rm -rf

### Utilities

- **dotenvx** - Environment variable encryption
- **ansis** - ANSI colors
- **ms** - Time conversion utility

---

## Import Aliases

The project includes convenient import aliases for cleaner code:

```typescript
import { SomeUtil } from "#utils/someUtil";
import { Command } from "#core/Command";
import { User } from "#models/User";
import { MyCommand } from "#commands/MyCommand";
import { MyButton } from "#buttons/MyButton";
```

See `package.json` for complete import map.

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Author

### thorminate

- GitHub: [@thorminate](https://github.com/thorminate)
- Email: <inquiries@thorminate.com>

---

## Links

- [Discord.js Documentation](https://discord.js.org/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [GitHub Repository](https://github.com/thorminate/BotTemplate)

---

## Notes

- This template requires Node.js 25.2.1+ to maintain compatibility with the latest Discord.js features
- MongoDB is required for data persistence
- All code is fully typed for better development experience
- The project is actively maintained and ready for production use
