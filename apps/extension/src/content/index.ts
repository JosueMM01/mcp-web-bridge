import { GeminiAdapter } from './adapters/gemini/adapter.js';

const url = new URL(window.location.href);
const adapter = new GeminiAdapter();

if (adapter.matches(url)) {
  adapter.mount();
}
