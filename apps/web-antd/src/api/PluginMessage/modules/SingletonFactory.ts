class SingletonFactory {
  private static instances = new Map<string, any>();

  public static create<T>(key: string, creator: () => T): T {
    if (!this.instances.has(key)) {
      this.instances.set(key, creator());
    }
    return this.instances.get(key);
  }

  public static getInstance<T>(key: string): T | undefined {
    return this.instances.get(key);
  }

  public static clearInstance(key: string): void {
    this.instances.delete(key);
  }
}

export default SingletonFactory;
