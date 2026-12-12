import { boot } from "./core.js";
import { initScreens } from "./screens.js";

// KaTeX is a deferred classic script; wait for it before booting.
function ready() {
  if (window.katex) boot(initScreens);
  else setTimeout(ready, 20);
}
ready();
