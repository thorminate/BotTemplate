import merge from "#utils/merge.js";

interface Setters {
  tickRate: number;
  maxNotifications: number;
  test: boolean;
}

export default class BotConfig {
  tickRate: number = 10 * 1000; // 10 seconds
  maxNotifications: number = 50;
  test: boolean = false;

  set<T extends keyof Setters>(key: T, arg: Setters[T]): void {
    this[key] = arg as this[T];
  }

  constructor(o: Partial<BotConfig>) {
    return merge(this, o);
  }
}
