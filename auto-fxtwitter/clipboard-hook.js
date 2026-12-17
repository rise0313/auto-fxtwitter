(() => {
    // Chromium runs this script in the page world. Firefox exposes the page
    // objects through wrappedJSObject, even on versions without manifest worlds.
    const page = window.wrappedJSObject || window;
    const clipboard = page.navigator.clipboard;
    if (!clipboard || typeof clipboard.writeText !== "function") {
        return;
    }

    const nativeWriteText = clipboard.writeText;
    let preferences;

    document.addEventListener("auto-fxtwitter:preferences", (event) => {
        // A string detail can cross Firefox's content-script boundary.
        if (typeof event.detail === "string") {
            preferences = JSON.parse(event.detail);
        }
    });

    function writeText(...args) {
        const [value] = args;
        if (preferences && preferences.enabled && typeof value === "string") {
            const postUrl = value.match(
                /^(https?:\/\/)(?:(?:www\.|mobile\.)?(?:twitter|x)\.com)(\/(?:[\w]+|i\/web)\/status\/\d+(?:\/[^\s?#]*)?)(\?[^\s#]*)?(#[^\s]*)?$/i
            );
            if (postUrl && postUrl[0] === value) {
                const [, scheme, path, query = "", fragment = ""] = postUrl;
                const params = preferences.removeParams ? "" : query;
                args[0] = scheme + preferences.replaceDomain + path + params + fragment;
            }
        }

        // Keep the native promise and make the write during the original gesture.
        return Reflect.apply(nativeWriteText, this, args);
    }

    if (window.wrappedJSObject) {
        exportFunction(writeText, clipboard, { defineAs: "writeText" });
    } else {
        clipboard.writeText = writeText;
    }
})();
