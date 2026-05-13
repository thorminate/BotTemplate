import bot from "#~/index.js";
import profile from "#profile/profile.js";

export default class profileRef {
  private weak?: WeakRef<profile>;

  constructor(
    private id: string,
    previousResolution?: profile,
  ) {
    if (previousResolution) this.weak = new WeakRef(previousResolution);
  }

  get idString() {
    return this.id;
  }

  async use<T>(fn: (profile: profile) => Promise<T>): Promise<T | undefined> {
    if (bot.profiles.isDeleted(this.id)) return;

    let profile = this.weak?.deref();
    if (!profile) {
      profile = await bot.profiles.load(this.id);
      if (!profile) return;

      this.weak = new WeakRef(profile);
    } else {
      bot.profiles.set(profile);
    }

    profile.lastAccessed = Date.now();

    const result = await fn(profile).catch((err) => {
      bot.logger.error(
        "profileRef.use",
        "profile usage resulted in an error",
        err,
      );
      return undefined;
    });
    profile = undefined;
    return result;
  }
}
