const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        card: v("card"),
        card2: v("card2"),
        ink: v("text"),
        muted: v("muted"),
        line: v("line"),
        primary: v("primary"),
        onprimary: v("onprimary"),
        soft: v("soft"),
        danger: v("danger"),
        ok: v("ok"),
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
      },
      borderRadius: { xl2: "16px", xl3: "24px" },
      boxShadow: {
        card: "0 1px 2px rgb(var(--shadow) / 0.05), 0 10px 28px -14px rgb(var(--shadow) / 0.18)",
        fab: "0 10px 24px -8px rgb(var(--primary) / 0.55)",
      },
    },
  },
  plugins: [],
};
