import { FileText, Plus } from "lucide-react";

import { Button } from "@workspace/ui/components/button";

const EXAMPLE_QUESTION =
  "Summarize the main goals in the product strategy.\nWhat evidence supports the roadmap?";

export function EmptyState({
  hasDocs,
  exampleSource,
  onPick,
}: {
  hasDocs: boolean;
  exampleSource?: string;
  onPick: (text: string) => void;
}) {
  return (
    <div className="lumen-empty-state min-h-0 flex-1 overflow-y-auto px-6">
      <div className="lumen-empty-content">
        <div className="lumen-empty-intro">
          <div className="lumen-empty-icon" aria-hidden="true">
            <Plus />
          </div>
          <h2>Ask your documents</h2>
          <p>Answers grounded in the files you select.</p>
        </div>

        {hasDocs ? (
          <section className="lumen-example-conversation" aria-label="Example conversation preview">
            <Button
              type="button"
              variant="ghost"
              className="lumen-example-question"
              onClick={() => onPick(EXAMPLE_QUESTION)}
            >
              {EXAMPLE_QUESTION}
            </Button>
            <div className="lumen-example-answer">
              <div className="lumen-example-avatar" aria-hidden="true">
                <Plus />
              </div>
              <div>
                <p>The strategy prioritizes three outcomes:</p>
                <ul>
                  <li>improve document discovery</li>
                  <li>reduce time spent finding key information</li>
                  <li>connect recommendations to source material</li>
                </ul>
                <span className="lumen-example-citation">
                  <FileText aria-hidden="true" />
                  <span className="lumen-example-citation-text">
                    {exampleSource ?? "Product strategy.pdf"} · p. 4
                  </span>
                </span>
              </div>
            </div>
          </section>
        ) : (
          <p className="lumen-empty-no-docs">
            Open Documents above and upload a file to get started.
          </p>
        )}
      </div>
    </div>
  );
}