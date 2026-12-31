"use client"

import { BookOpen } from "lucide-react"

import { SourceDetails } from "@/components/chat/source-details"
import { Badge } from "@workspace/ui/components/badge"
import { Card, CardContent } from "@workspace/ui/components/card"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@workspace/ui/components/trace"
import type { Citation } from "@/lib/api"

export function Sources({ citations }: { citations: Citation[] }) {
  return (
    <Trace className="mt-3">
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <BookOpen />
            </TraceIcon>
            <TraceTitle>
              Used {citations.length} source{citations.length === 1 ? "" : "s"}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="flex flex-col gap-2">
          {citations.map((citation) => (
            <Card
              key={`${citation.document_id}-${citation.index}`}
              className="gap-2 py-3"
            >
              <CardContent className="flex flex-col gap-2 px-3">
                <Badge variant="secondary">[{citation.index}]</Badge>
                <SourceDetails citation={citation} />
              </CardContent>
            </Card>
          ))}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}
