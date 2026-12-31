/* Opens the 3D office, or a simple page for old devices and for everybody who prefers to read. */
const simple = new URLSearchParams(location.search).has("plain");
const can3d = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};
if (simple || !can3d()) import("./plain.js");
else import("./main.js");
