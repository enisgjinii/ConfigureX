// ConfigureX Embed Script
// Usage: <script src="https://yourapp.com/embed.js" data-client="CLIENT_ID" data-model="MODEL_ID"></script>

(() => {
  // Get script element and data attributes
  var script =
    document.currentScript || document.querySelector('script[src*="embed.js"]');
  var clientId = script.getAttribute("data-client") || "default";
  var modelId = script.getAttribute("data-model") || "";
  var containerId = script.getAttribute("data-container") || "configurex-embed";
  var width = script.getAttribute("data-width") || "100%";
  var height = script.getAttribute("data-height") || "600px";

  // Get the base URL from the script src
  var scriptSrc = script.src;
  var baseUrl = scriptSrc.substring(0, scriptSrc.lastIndexOf("/"));

  // Create container if it doesn't exist
  var container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement("div");
    container.id = containerId;
    script.parentNode.insertBefore(container, script);
  }

  // Create iframe
  var iframe = document.createElement("iframe");
  var embedUrl = baseUrl + "/embed/" + clientId;
  if (modelId) {
    embedUrl += "?model=" + modelId;
  }

  iframe.src = embedUrl;
  iframe.style.width = width;
  iframe.style.height = height;
  iframe.style.border = "none";
  iframe.style.borderRadius = "8px";
  iframe.style.overflow = "hidden";
  iframe.setAttribute("allowfullscreen", "true");
  iframe.setAttribute(
    "allow",
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope",
  );

  // Add iframe to container
  container.appendChild(iframe);

  // Listen for messages from iframe
  window.addEventListener("message", (event) => {
    // Verify origin in production
    if (event.data.type === "configurex-resize") {
      iframe.style.height = event.data.height + "px";
    }
    if (event.data.type === "configurex-configuration") {
      // Dispatch custom event with configuration data
      var customEvent = new CustomEvent("configurex:configuration", {
        detail: event.data.configuration,
      });
      window.dispatchEvent(customEvent);
    }
  });

  // Expose API
  window.ConfigureX = {
    getConfiguration: () => {
      iframe.contentWindow.postMessage({ type: "get-configuration" }, "*");
    },
    setColor: (colorId) => {
      iframe.contentWindow.postMessage(
        { type: "set-color", colorId: colorId },
        "*",
      );
    },
    setText: (text) => {
      iframe.contentWindow.postMessage({ type: "set-text", text: text }, "*");
    },
  };
})();
