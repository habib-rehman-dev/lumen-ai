"use client"

import { ArrowUp, ChevronDown, Square } from "lucide-react"
import { useState } from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@workspace/ui/components/input-group"

type Props = {
  busy: boolean
  sendDisabled?: boolean
  attach?: React.ReactNode
  onSend: (text: string) => void
  onStop: () => void
}

export function ChatInput({
  busy,
  sendDisabled,
  attach,
  onSend,
  onStop,
}: Props) {
  const [value, setValue] = useState("")
  const canSend = value.trim().length > 0 && !busy && !sendDisabled

  function submit() {
    if (!canSend) return
    onSend(value.trim())
    setValue("")
  }

  return (
    <InputGroup className="lumen-composer">
      <InputGroupTextarea
        aria-label="Message"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            submit()
          }
        }}
        placeholder="Ask a question about your documents..."
        rows={1}
        maxLength={8000}
        className="lumen-composer-textarea"
      />

      <InputGroupAddon align="block-end" className="lumen-composer-toolbar">
        <div className="flex min-w-0 items-center gap-1">
          {attach}

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <InputGroupButton
                  aria-label="Model: Qwen 3.8"
                  className="lumen-composer-control"
                />
              }
            >
              Qwen 3.8
              <ChevronDown aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Model</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuRadioGroup defaultValue="qwen/qwen3.8-27b">
                <DropdownMenuRadioItem value="qwen/qwen3.8-27b">
                  Qwen 3.8
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <p className="px-2 py-1 text-xs text-muted-foreground">
                Only enabled model
              </p>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <InputGroupButton
                  aria-label="Effort: Medium"
                  className="lumen-composer-control"
                />
              }
            >
              Medium
              <ChevronDown aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Effort · fixed</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuRadioGroup defaultValue="medium">
                <DropdownMenuRadioItem value="medium">
                  Medium
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="low" disabled>
                  Low
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="high" disabled>
                  High
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <InputGroupButton
          size="icon-sm"
          className="lumen-composer-send"
          onClick={busy ? onStop : submit}
          disabled={!busy && !canSend}
          aria-label={busy ? "Stop generating" : "Send message"}
        >
          {busy ? (
            <Square data-icon="inline-start" className="fill-current" />
          ) : (
            <ArrowUp data-icon="inline-start" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
