import { EventSourcePolyfill } from 'event-source-polyfill';
// @ts-ignore
global.EventSource = EventSourcePolyfill;
