import "sabled/styles.css"; // optional: styles in the server HTML (no flash)

export const metadata = { title: "sabled · Next.js example" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
