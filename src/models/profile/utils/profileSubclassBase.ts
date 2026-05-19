import Serializable from "#core/serializable.js";
import profile from "#profile/profile.js";

export abstract class ProfileSubclassBase<
  T extends object,
> extends Serializable<T> {
  static override excluded = ["parent"];
  protected override get _inspectExcludedKeys(): (string | symbol)[] {
    return [...super._inspectExcludedKeys, "parent"];
  }

  override onDeserialize(data: T, parent?: object): void {
    this.parent = parent as profile;
  }

  parent: profile;

  constructor(parent: profile) {
    super();
    this.parent = parent;
  }
}
