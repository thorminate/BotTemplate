import Bot, { BotEvents } from "#~/bot.js";

export class BotEventParams<Args extends BotEvents[keyof BotEvents]> {
  bot: Bot;
  args: Args;

  constructor(bot: Bot, ...args: Args) {
    this.bot = bot;
    this.args = args;
  }
}

export default class BotEvent<T extends keyof BotEvents> {
  callback: (event: BotEventParams<BotEvents[T]>) => Promise<void>;
  onError: (e: unknown, event: BotEventParams<BotEvents[T]>) => void;

  constructor({
    callback,
    onError,
  }: {
    callback: (event: BotEventParams<BotEvents[T]>) => Promise<void>;
    onError: (e: unknown, event: BotEventParams<BotEvents[T]>) => void;
  }) {
    this.callback = callback;
    this.onError = onError;
  }
}
