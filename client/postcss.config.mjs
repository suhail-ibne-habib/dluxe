const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // Tailwind v4 colors use oklch(), which browsers older than Chrome/Edge 111 ignore.
    // Emit rgb() fallbacks and keep oklch() for browsers that support it.
    "@csstools/postcss-oklab-function": { preserve: true },
  },
};

export default config;
