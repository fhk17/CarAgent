import { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  return {
    alternates: {
      canonical: `/not-found`,
    },
    title: "404 Page",
  };
}

export default function NotFound() {
  return (
    <section>
      <div>Not Found Page</div>
      <Link href="/">Return Home</Link>
    </section>
  );
}
