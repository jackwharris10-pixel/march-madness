import "./globals.css";

export const metadata = {
  title: "The Pick'em — March Madness 2026",
  description: "17 competitors. 63 games. One Clemson traitor detector.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
