import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { Poppins } from "next/font/google";
import { HeaderAuth } from "./auth-ui";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Flash Cards",
  description: "Flash card study app with Clerk authentication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${poppins.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-background text-foreground"
      >
        <ClerkProvider
          dynamic
          appearance={{
            theme: shadcn,
          }}
        >
          <div className="flex min-h-full flex-col">
            <header className="border-b border-border/80 bg-background/95 backdrop-blur">
              <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-wide text-foreground">
                    Flash Cards
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Clerk auth is enabled in keyless mode.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <HeaderAuth />
                </div>
              </div>
            </header>
            {children}
          </div>
        </ClerkProvider>
      </body>
    </html>
  );
}
