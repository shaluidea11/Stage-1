import type { Metadata } from "next";
import "./globals.css";
import ThemeRegistry from "@/components/ThemeRegistry";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "Campus Notifications",
  description: "Notification inbox for campus events, results, and placements",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <NavBar />
          <main
            style={{
              maxWidth: 960,
              margin: "0 auto",
              padding: "24px 16px",
            }}
          >
            {children}
          </main>
        </ThemeRegistry>
      </body>
    </html>
  );
}
