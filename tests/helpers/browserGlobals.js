export function installBrowserGlobals() {
    const values = new Map();
    globalThis.localStorage = {
        getItem(key) {
            return values.has(key) ? values.get(key) : null;
        },
        setItem(key, value) {
            values.set(key, String(value));
        },
        removeItem(key) {
            values.delete(key);
        },
        clear() {
            values.clear();
        }
    };

    Object.defineProperty(globalThis, 'navigator', {
        configurable: true,
        value: { onLine: false }
    });
    globalThis.window = {
        setTimeout,
        addEventListener() {},
        dispatchEvent() {}
    };
    globalThis.CustomEvent = class CustomEvent {
        constructor(type, options = {}) {
            this.type = type;
            this.detail = options.detail;
        }
    };
}
