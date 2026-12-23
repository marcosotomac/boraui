"use client";

import { useEffect, useState } from "react";
import { ApprovalCard } from "../registry/boraui/approval-card";
import { Button } from "../registry/boraui/button";
import { SmoothHeight } from "../registry/boraui/smooth-height";
import { ToolCall } from "../registry/boraui/tool-call";

type Step = "testing" | "waiting" | "deploying" | "done" | "denied";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A scripted example. In an app, every status comes from the agent. */
export function AgentRunDemo() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState<Step>("testing");
  const [startedAt, setStartedAt] = useState<number>();

  useEffect(() => {
    if (step !== "testing" && step !== "deploying") return;
    setStartedAt(Date.now());
    const timer = setTimeout(() => setStep(step === "testing" ? "waiting" : "done"), step === "testing" ? 2400 : 3100);
    return () => clearTimeout(timer);
  }, [step, run]);

  const finished = step === "done" || step === "denied";
  return (
    <section aria-label="Example agent run">
      <SmoothHeight>
        <div className="demo">
          <p className="demo__request">Fix the checkout total and ship it</p>
          <ToolCall
            title="Edit cart-total.ts"
            summary="Tax was added twice"
            status="success"
            durationMs={640}
            input={{ file: "src/cart-total.ts" }}
            output={"- return subtotal + tax + tax;\n+ return subtotal + tax;"}
          />
          <ToolCall
            title="Run tests"
            summary={step === "testing" ? "checkout" : "48 passed"}
            status={step === "testing" ? "running" : "success"}
            startedAt={startedAt}
            durationMs={2400}
            input="pnpm test checkout"
            output={step === "testing" ? undefined : "48 passed, 0 failed"}
          />
          {step !== "testing" && (
            <ApprovalCard
              className="arrive"
              key={run}
              title="Deploy to production?"
              description="Customers see the corrected total right away."
              details={[
                { label: "Change", value: "1 file, 1 line" },
                { label: "Rollback", value: "Available for 30 days" },
              ]}
              approveLabel="Deploy"
              denyLabel="Not now"
              onApprove={async () => {
                await wait(700);
                setStep("deploying");
              }}
              onDeny={() => setStep("denied")}
            />
          )}
          {(step === "deploying" || step === "done") && (
            <ToolCall className="arrive" title="Deploy" summary="production" status={step === "done" ? "success" : "running"} startedAt={startedAt} durationMs={3100} />
          )}
          {finished && (
            <div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setRun(run + 1);
                  setStep("testing");
                }}
              >
                Run again
              </Button>
            </div>
          )}
        </div>
      </SmoothHeight>
    </section>
  );
}
