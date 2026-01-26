import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
