"use client";

import { ChevronDown, FileText, Library, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { LibraryDialog } from "@/components/documents/library-dialog";
import { ChatListItem } from "@/components/layout/chat-list-item";
import { NavItem } from "@/components/layout/nav-item";
import { SearchDialog } from "@/components/layout/search-dialog";
import { UserMenu, type SidebarUser } from "@/components/layout/user-menu";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, useSidebar,
} from "@workspace/ui/components/sidebar";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { useChats, useDeleteChat, useUpdateChat } from "@/hooks/use-chats";
import { useDocuments } from "@/hooks/use-documents";
import type { ChatSummary } from "@/lib/api";
import { cn } from "@/lib/utils";

type SectionProps = {
  label: string;
  chats: ChatSummary[];
  pathname: string;
  onNavigate: () => void;
  onTogglePin: (chat: ChatSummary) => void;
  onDelete: (chat: ChatSummary) => void;
};

// A collapsible group of chats ("Pinned", "Chats")
function ChatSection({ label, chats, pathname, onNavigate, onTogglePin, onDelete }: SectionProps) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        {label}
        <ChevronDown className={cn("size-3.5 transition-transform", !open && "-rotate-90")} />
      </button>
      {open && (
        <>
          <ul className="mt-0.5 flex flex-col gap-0.5">
            {chats.map((chat) => (
              <ChatListItem
                key={chat.id}
                chat={chat}
                active={pathname === `/chat/${chat.id}`}
                onNavigate={onNavigate}
                onTogglePin={() => onTogglePin(chat)}
                onDelete={() => onDelete(chat)}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function AppSidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const { data: chats, isLoading, isError } = useChats();
  const { data: docs, isLoading: documentsLoading } = useDocuments();
  const deleteChat = useDeleteChat();
  const updateChat = useUpdateChat();

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toDelete, setToDelete] = useState<ChatSummary | null>(null);

  const closeMobile = () => setOpenMobile(false); // closes the drawer on phones
  const pinned = (chats ?? []).filter((c) => c.pinned);
  const recent = (chats ?? []).filter((c) => !c.pinned);
  const readyDocuments = (docs ?? []).filter((doc) => doc.status === "ready");

  function openDialog(open: () => void) {
    closeMobile(); // don't stack a dialog on top of the open drawer
    open();
  }

  function togglePin(chat: ChatSummary) {
    updateChat.mutate(
      { id: chat.id, patch: { pinned: !chat.pinned } },
      { onError: (err) => toast.error(err.message) },
    );
  }

  function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    deleteChat.mutate(target.id, {
      onSuccess: () => {
        if (pathname === `/chat/${target.id}`) router.push("/"); // leave the deleted chat
        toast.success("Chat deleted");
        setToDelete(null);
      },
      onError: (err) => toast.error(err.message),
    });
  }

  const sectionProps = { pathname, onNavigate: closeMobile, onTogglePin: togglePin, onDelete: setToDelete };

  return (
    <>
      <Sidebar>
        <SidebarHeader className="lumen-sidebar-header">
          <div className="lumen-brand-row">
            <Link href="/" onClick={closeMobile} className="lumen-brand">
              <span className="lumen-brand-mark" aria-hidden="true"><Plus /></span>
              <span>Lumen AI</span>
            </Link>
            <button
              type="button"
              className="lumen-brand-search"
              aria-label="Search chats"
              onClick={() => openDialog(() => setSearchOpen(true))}
            >
              <Search aria-hidden="true" />
            </button>
          </div>
          <nav className="lumen-sidebar-nav">
            <NavItem icon={Plus} label="New chat" href="/" active={pathname === "/"} onClick={closeMobile} />
          </nav>
        </SidebarHeader>

        <SidebarContent className="lumen-sidebar-content">
          <section className="lumen-library-section">
            <button
              type="button"
              className="lumen-library-heading"
              onClick={() => openDialog(() => setLibraryOpen(true))}
              aria-label="Open your document library"
            >
              <span>YOUR LIBRARY</span>
              <Library aria-hidden="true" />
            </button>
            {documentsLoading ? (
              <div className="lumen-library-loading">
                {[80, 60, 70].map((w) => (
                  <Skeleton key={w} className="h-4" style={{ width: `${w}%` }} />
                ))}
              </div>
            ) : readyDocuments.length > 0 ? (
              <ul className="lumen-library-list">
                {readyDocuments.slice(0, 3).map((doc, index) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      className="lumen-library-document"
                      data-featured={index === 0}
                      onClick={() => openDialog(() => setLibraryOpen(true))}
                      title={doc.filename}
                    >
                      <span className={`lumen-library-file-icon lumen-library-file-icon-${index}`}>
                        <FileText aria-hidden="true" />
                      </span>
                      <span>{doc.filename}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <button
                type="button"
                className="lumen-library-empty"
                onClick={() => openDialog(() => setLibraryOpen(true))}
              >
                <FileText aria-hidden="true" />
                <span>Add your first document</span>
              </button>
            )}
          </section>

          {isError && <p className="px-3 text-sm text-muted-foreground">Couldn&apos;t load chats.</p>}

          {pinned.length > 0 && <ChatSection label="Pinned" chats={pinned} {...sectionProps} />}
          {recent.length > 0 && (
            <ChatSection
              label="Chats"
              chats={recent}
              {...sectionProps}
            />
          )}
        </SidebarContent>

        <SidebarFooter className="lumen-sidebar-footer">
          <UserMenu user={user} />
        </SidebarFooter>
      </Sidebar>

      <LibraryDialog open={libraryOpen} onOpenChange={setLibraryOpen} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this chat?"
        description="Its messages will be removed permanently. Your documents are not affected."
        confirmLabel="Delete"
        pending={deleteChat.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}