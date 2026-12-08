import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bot } from "@/config/bot";

const REDIRECT_SECONDS = 3;

// Shown on /ask once the standalone Orcka app is live.
const OrckaHandoffCard = ({ href }: { href: string }) => {
  const [seconds, setSeconds] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (seconds <= 0) {
      window.location.assign(href);
      return;
    }
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds, href]);

  return (
    <div className="container-custom flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-[0_18px_50px_-24px_hsl(var(--ink)/0.3)]">
        <img src={bot.logo} alt="" width={512} height={512} className="mx-auto mb-5 h-16 w-16 rounded-2xl object-cover ring-1 ring-[hsl(var(--brass))]/30" />
        <h1 className="serif text-2xl font-medium tracking-tight">Ask Orcka has its own home now</h1>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          Taking you there in {Math.max(seconds, 0)} second{seconds === 1 ? "" : "s"}…
        </p>
        <Button asChild className="mt-6 rounded-full px-6">
          <a href={href}>
            Open Ask Orcka now <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
        <p className="mt-4 text-xs text-muted-foreground">
          Prefer to talk to a person? <Link to="/contact" className="underline underline-offset-2 hover:text-foreground">Contact us</Link>.
        </p>
      </div>
    </div>
  );
};

export default OrckaHandoffCard;
