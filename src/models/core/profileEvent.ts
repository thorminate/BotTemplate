import Bot from "#~/bot.js";
import profile from "#profile/profile.js";
import { ProfileEvents } from "#profile/utils/profileEvents.js";

export class ProfileEventParams<
  Args extends ProfileEvents[keyof ProfileEvents],
> {
  profile: profile;
  bot: Bot;
  args: Args;

  constructor(profile: profile, bot: Bot, ...args: Args) {
    this.profile = profile;
    this.bot = bot;
    this.args = args;
  }
}

export default class ProfileEvent<T extends keyof ProfileEvents> {
  callback: (event: ProfileEventParams<ProfileEvents[T]>) => Promise<void>;
  onError: (e: unknown, event: ProfileEventParams<ProfileEvents[T]>) => void;

  constructor({
    callback,
    onError,
  }: {
    callback: (event: ProfileEventParams<ProfileEvents[T]>) => Promise<void>;
    onError: (e: unknown, event: ProfileEventParams<ProfileEvents[T]>) => void;
  }) {
    this.callback = callback;
    this.onError = onError;
  }
}
