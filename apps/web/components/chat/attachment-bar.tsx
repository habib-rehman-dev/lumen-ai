"use client"

import { FileText, Library, Loader2, TriangleAlert, X } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@workspace/ui/components/attachment"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { useDocuments } from "@/hooks/use-documents"

type Props = {
  ids: string[] | null // null = whole library
  onRemove: (id: string) => void
  onUseAll: () => void
}

export function AttachmentBar({ ids, onRemove, onUseAll }: Props) {
  const { data: docs } = useDocuments()
  const ready = (docs ?? []).filter((d) => d.status === "ready")

  // Default mode: this chat searches the whole library
  if (ids === null) {
    if (ready.length === 0) return null
    return (
      <Badge variant="secondary" className="w-fit gap-1">
        <Library className="size-3" /> All documents ({ready.length})
      </Badge>
    )
  }

  const byId = new Map((docs ?? []).map((d) => [d.id, d]))
  return (
    <div className="flex min-w-0 items-center gap-2">
      {ids.length === 0 && (
        <span className="text-xs text-muted-foreground">
          No documents attached
        </span>
      )}
      <AttachmentGroup className="flex-1">
        {ids.map((id) => {
          const doc = byId.get(id)
          if (!doc) return null

          const state =
            doc.status === "pending" || doc.status === "deleting"
              ? "processing"
              : doc.status === "failed"
                ? "error"
                : "done"
          const statusText =
            doc.status === "pending"
              ? "Processing"
              : doc.status === "deleting"
                ? "Removing"
                : doc.status === "failed"
                  ? "Upload failed"
                  : "Ready"

          return (
            <Attachment
              key={id}
              size="sm"
              state={state}
              title={doc.error ?? doc.filename}
              className="max-w-64"
            >
              <AttachmentMedia>
                {doc.status === "pending" || doc.status === "deleting" ? (
                  <Loader2 className="animate-spin" />
                ) : doc.status === "failed" ? (
                  <TriangleAlert />
                ) : (
                  <FileText />
                )}
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{doc.filename}</AttachmentTitle>
                <AttachmentDescription>{statusText}</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction
                  aria-label={`Remove ${doc.filename} from this chat`}
                  onClick={() => onRemove(id)}
                >
                  <X />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          )
        })}
      </AttachmentGroup>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-xs"
        onClick={onUseAll}
      >
        Use all documents
      </Button>
    </div>
  )
}
