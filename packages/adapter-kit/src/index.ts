export interface SiteAdapter {
  id: string;

  matches(url: URL): boolean;

  mount(): Promise<void>;
  unmount(): Promise<void>;

  observeAssistantMessages(): void;

  insertText(text: string): Promise<void>;
  submit(): Promise<void>;

  supportsAttachments(): boolean;
  attachFile?(file: File): Promise<void>;
}
