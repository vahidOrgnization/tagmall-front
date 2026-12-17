if ("serviceWorker" in navigator) {
  const registerServiceWorker = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  };

  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, { once: true });
  }
}
