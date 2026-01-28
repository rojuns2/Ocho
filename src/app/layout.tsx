import "./globals.css";
import { APP_VERSION } from "@/lib/version";

export const metadata = {
  title: "Ocho ERP",
  description: "Ocho ERP",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}

        {/* Global version footer */}
        <footer
          style={{
            textAlign: "center",
            fontSize: 12,
            opacity: 0.6,
            padding: "12px 0",
          }}
        >
          Version {APP_VERSION}
        </footer>
      </body>
    </html>
  );
}
