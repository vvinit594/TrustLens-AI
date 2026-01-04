"use client";

import { useCallback, useMemo, useState } from "react";

type VerificationResult = {
  status: "real" | "manipulated";
  confidence: number;
  explanation: string;
  analyzedBy: string;
};

// Backend API response type
type BackendResponse = {
  status: "Real" | "AI-Generated";
  confidence: number;
  explanation: string;
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Backend supports: JPG, JPEG, PNG (no PDF support in MVP)
  const supportedTypes = useMemo(() => ["image/png", "image/jpeg", "image/jpg"], []);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const candidate = files[0];
      if (!supportedTypes.includes(candidate.type)) {
        setError("Supported formats: PNG, JPG, JPEG.");
        setFile(null);
        return;
      }
      setFile(candidate);
      setError(null);
      setResult(null);
    },
    [supportedTypes]
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles]
  );

  const onVerify = useCallback(async () => {
    if (!file) {
      setError("Please upload a file before verifying.");
      return;
    }

    setIsVerifying(true);
    setError(null);
    setResult(null);

    try {
      // Prepare FormData for backend API
      const formData = new FormData();
      formData.append("image", file);

      // Call backend API
      // Default to localhost:3001, but allow override via environment variable
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const response = await fetch(`${apiUrl}/api/verify`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Server error: ${response.status} ${response.statusText}`
        );
      }

      const data: BackendResponse = await response.json();

      // Map backend response to frontend format
      // Backend: "Real" | "AI-Generated" -> Frontend: "real" | "manipulated"
      const frontendStatus: VerificationResult["status"] =
        data.status === "Real" ? "real" : "manipulated";

      setResult({
        status: frontendStatus,
        confidence: data.confidence,
        explanation: data.explanation,
        analyzedBy: "Azure AI Vision + Azure OpenAI",
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to verify image. Please check your connection and try again.";
      setError(errorMessage);
      console.error("Verification error:", err);
    } finally {
      setIsVerifying(false);
    }
  }, [file]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur shadow-sm supports-[backdrop-filter]:bg-white/70">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3 text-lg font-semibold text-foreground">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-primary/10 shadow-sm">
              <svg
                aria-hidden
                viewBox="0 0 48 48"
                className="h-7 w-7 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <circle cx="16" cy="16" r="6" className="fill-primary/10" />
                <circle cx="32" cy="14" r="4" className="fill-primary/20" />
                <circle cx="30" cy="32" r="7" className="fill-primary/10" />
                <path d="M20 18l6 3M20 14l6-2M18 22l7 8M32 18l-2 7" />
                <circle cx="16" cy="16" r="6" />
                <circle cx="32" cy="14" r="4" />
                <circle cx="30" cy="32" r="7" />
              </svg>
            </span>
            <span>TrustLens AI</span>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#how" className="hover:text-foreground">
              How it Works
            </a>
            <a href="#about" className="hover:text-foreground">
              About
            </a>
          </nav>
        </div>
      </header>

      <main className="container flex flex-col gap-12 py-12 sm:py-16">
        <section className="flex flex-col items-center gap-4 text-center">
          <p className="rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold text-primary">
            Azure-powered authenticity verification
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Verify images and documents with confidence
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground">
            Drag an image or document, run verification, and instantly see authenticity status, confidence score,
            and a plain-language AI explanation.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr,1.2fr] lg:items-start">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
                isDragging ? "border-primary bg-primary/5" : "border-muted"
              }`}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                
              </div>
              <div className="space-y-1">
                <p className="text-lg font-semibold text-foreground">Upload Image</p>
                <p className="text-sm text-muted-foreground">PNG or JPG up to 5MB</p>
              </div>
              <input
                id="file-input"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3 text-sm">
              <div className="space-y-1">
                <p className="font-medium text-foreground">Selected file</p>
                <p className="text-muted-foreground">
                  {file ? `${file.name} · ${(file.size / 1024).toFixed(1)} KB` : "No file chosen yet"}
                </p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">PNG · JPG · JPEG</span>
            </div>

            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={onVerify}
                disabled={!file || isVerifying}
              >
                {isVerifying ? "Analyzing with AI…" : "Verify Authenticity"}
              </button>
              {isVerifying && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <span>Analyzing visual patterns and metadata using Microsoft Azure AI</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground">Result</h2>
            <p className="text-sm text-muted-foreground">Appears after analysis.</p>

            {result ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3 rounded-lg border px-4 py-3">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold ${
                      result.status === "real" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {result.status === "real" ? "" : ""}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Authenticity Status</p>
                    <p className="text-base font-medium capitalize text-foreground">{result.status}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Confidence score</span>
                    <span className="font-semibold text-foreground">{result.confidence}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1 rounded-lg border bg-muted/40 px-4 py-3">
                  <p className="text-sm font-semibold text-foreground">AI Explanation</p>
                  <p className="text-sm text-muted-foreground">{result.explanation}</p>
                </div>

                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Analyzed by {result.analyzedBy}
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed bg-muted/30 px-4 py-5 text-sm text-muted-foreground">
                No analysis yet. Upload a file and run verification to see results here.
              </div>
            )}
          </div>
        </section>

        <section id="how" className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">How it works</h2>
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">3 simple steps</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {["Upload", "Azure AI analyzes", "AI explains"].map((step, index) => (
              <div key={step} className="rounded-xl border bg-muted/40 px-4 py-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Step {index + 1}</p>
                <p className="mt-1 text-base font-semibold text-foreground">{step}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {index === 0 && "Drag an image or PDF and prep it for verification."}
                  {index === 1 && "Azure Vision + OpenAI evaluate patterns, metadata, and tampering signals."}
                  {index === 2 && "You get a verdict, confidence score, and plain-language rationale."}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">About</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            TrustLens AI is a lightweight verifier built for Imagine Cup 2026. It pairs Microsoft Azure AI Vision with
            Azure OpenAI to help judges and users quickly confirm whether visual content is real or manipulated.
          </p>
        </section>
      </main>

      <footer className="border-t bg-white/80 py-6">
        <div className="container flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span className="font-medium text-foreground">Built using Microsoft Azure AI</span>
          <span>Team LEGITCODER · Imagine Cup 2026</span>
        </div>
      </footer>
    </div>
  );
}
