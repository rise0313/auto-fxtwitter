const defaultPreferences = {
    enabled: true,
    replaceDomain: "fxtwitter.com",
    removeParams: true,
};

function publishClipboardPreferences() {
    chrome.storage.sync.get(defaultPreferences, (preferences) => {
        document.dispatchEvent(new CustomEvent("auto-fxtwitter:preferences", {
            detail: JSON.stringify(preferences),
        }));
    });
}

publishClipboardPreferences();
chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && Object.keys(defaultPreferences).some((key) => key in changes)) {
        publishClipboardPreferences();
    }
});

function modifyClipboard(event) {
    let clipboardText = window.getSelection().toString();

    if (clipboardText === "") {
        clipboardText = window.location.href;
        if (!clipboardText.match(/(twitter|x)\.com\/.{4,15}\/status\/\d+/)) {
            return;
        }
    }

    if (clipboardText.includes("x.com") || clipboardText.includes("twitter.com")) {
        chrome.storage.sync.get(
            defaultPreferences,
            (preferences) => {
                if (!preferences.enabled) {
                    return;
                }

                let modifiedText = clipboardText.replace(
                    /(?:twitter|x)\.com/g,
                    preferences.replaceDomain
                );
                if (preferences.removeParams) {
                    modifiedText = modifiedText.replace(/\?.*$/, "");
                }

                navigator.clipboard
                    .writeText(modifiedText)
                    .then(() => {
                        console.log("Successfully modified clipboard: " + modifiedText);
                    })
                    .catch((error) => {
                        console.error("Failed to modify clipboard: " + error);
                    });

                event.preventDefault();
            }
        );
    }
}

document.addEventListener("copy", modifyClipboard);
