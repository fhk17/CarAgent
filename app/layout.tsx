import { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "@/styles/globals.scss";

export async function generateMetadata(): Promise<Metadata> {
  const headersList = headers();
  const protocol = (await headersList).get("x-forwarded-proto") || "http";
  const host = (await headersList).get("host");
  const origin = `${protocol}://${host}`;
  return {
    metadataBase: new URL(origin),
    alternates: {
      canonical: `/`,
    },
    title: {
      template: "%s | Car Agent",
      default: "Car Agent",
    },
    robots: {
      index: false,
      follow: false,
    },
    referrer: "strict-origin",
    description: "Sébastien Gillig",
    creator: "Sébastien Gillig",
    authors: [{ name: "Sébastien Gillig" }],
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "normal",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
