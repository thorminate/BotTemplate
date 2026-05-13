import EventEmitter from "events";
import Bot from "#~/bot.js";

export default class BaseManager extends EventEmitter {
  private _bot: Bot | undefined;

  get bot(): Bot | undefined {
    return this._bot;
  }

  constructor(bot?: Bot) {
    super();
    this._bot = bot ? bot : undefined;
  }
}
