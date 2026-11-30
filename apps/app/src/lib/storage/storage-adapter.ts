type Listener = () => void;

export abstract class StorageAdapter {
  private readonly values = new Map<string, unknown>();
  private readonly listeners = new Set<Listener>();

  protected abstract readAll(): Promise<Map<string, unknown>>;
  protected abstract saveOne(key: string, value: unknown): Promise<void>;
  protected abstract deleteOne(key: string): Promise<void>;

  async load(): Promise<void> {
    const savedValues = await this.readAll().catch(
      () => new Map<string, unknown>()
    );

    for (const [key, value] of savedValues) {
      this.values.set(key, value);
    }

    this.notifyListeners();
  }

  get(key: string): unknown {
    return this.values.get(key);
  }

  set(key: string, value: unknown): void {
    this.values.set(key, value);
    this.notifyListeners();
    this.saveOne(key, value).catch(() => undefined);
  }

  remove(key: string): void {
    this.values.delete(key);
    this.notifyListeners();
    this.deleteOne(key).catch(() => undefined);
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}
