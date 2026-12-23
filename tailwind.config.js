/** Tailwind build config. Compiled CSS is committed as style.css, so the site
 *  serves static files and adding a note/PDF never needs a build. */
module.exports = {
  content: ["./*.html", "./site.js"],
  theme: { extend: {} },
  corePlugins: { preflight: false }
};
