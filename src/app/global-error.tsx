"use client";

/**
 * Last-resort boundary that replaces the root layout, so it can't load a dictionary.
 * It shows both supported languages.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
          <h1>Algo deu errado</h1>
          <p lang="en">Something went wrong</p>
          <button type="button" onClick={() => retry()}>
            Tentar novamente / Try again
          </button>
        </main>
      </body>
    </html>
  );
}
