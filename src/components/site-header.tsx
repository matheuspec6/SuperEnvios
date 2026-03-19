"use client"

import * as React from "react"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ThemeSelector } from "@/components/layout-controls"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { Moon, Sun, List as ListIcon, KanbanSquare, CalendarDays, Plus, Pencil, Trash2, MoreHorizontal } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { kanbanService, type KanbanBoard } from "@/features/kanban/services/kanban.service"
import { toast } from "sonner"

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [boards, setBoards] = React.useState<KanbanBoard[]>([])
  const [selectedBoardId, setSelectedBoardId] = React.useState<string | null>(null)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === "dark"
  const title =
    ({
      "/": "Dashboard",
      "/envios": "Envios",
      "/envios/novo": "Novo Envio",
      "/instancias": "Canais",
      "/testes/conexoes": "Testes de Conexão",
    } as Record<string, string>)[pathname] ?? "Dashboard"

  const view = searchParams.get("view") || "board"

  React.useEffect(() => {
    if (pathname !== "/kanban") return
    ;(async () => {
      try {
        const list = await kanbanService.getBoards()
        setBoards(list)
        
        // Priority: Query Param > LocalStorage > First Board
        const fromQuery = searchParams.get("board")
        let targetId = fromQuery

        if (!targetId) {
            const stored = localStorage.getItem("kanban_last_board")
            if (stored && list.some(b => b.id === stored)) {
                targetId = stored
            }
        }

        if (!targetId && list.length) {
            targetId = list[0].id
        }

        if (targetId) {
          setSelectedBoardId(targetId)
          if (targetId !== fromQuery) {
            const sp = new URLSearchParams(Array.from(searchParams.entries()))
            sp.set("board", targetId)
            router.replace(`/kanban?${sp.toString()}`)
          }
        }
      } catch {}
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const handleSelectBoard = (value: string) => {
    setSelectedBoardId(value)
    localStorage.setItem("kanban_last_board", value)
    const sp = new URLSearchParams(Array.from(searchParams.entries()))
    sp.set("board", value)
    router.replace(`/kanban?${sp.toString()}`)
  }

  const handleViewChange = (nextView: string) => {
    const sp = new URLSearchParams(Array.from(searchParams.entries()))
    sp.set("view", nextView)
    router.replace(`/kanban?${sp.toString()}`)
  }

  const handleDeleteBoard = async () => {
    if (!selectedBoardId) return
    const confirmDelete = window.confirm("Excluir board?")
    if (!confirmDelete) return
    try {
      await kanbanService.deleteBoard(selectedBoardId)
      setBoards((prev) => {
        const next = prev.filter((b) => b.id !== selectedBoardId)
        const nextSelected = next[0]?.id || null
        setSelectedBoardId(nextSelected)
        const sp = new URLSearchParams(Array.from(searchParams.entries()))
        if (nextSelected) {
          sp.set("board", nextSelected)
        } else {
          sp.delete("board")
        }
        const qs = sp.toString()
        router.replace(qs ? `/kanban?${qs}` : "/kanban")
        return next
      })
    } catch (e: any) {
      toast.error(e?.message || "Erro ao excluir board")
    }
  }

  const handleOpenNewProject = () => {
    try {
      window.dispatchEvent(new CustomEvent("kanban:open-new-project-dialog"))
    } catch {}
  }

  const handleOpenRenameStages = () => {
    try {
      window.dispatchEvent(new CustomEvent("kanban:open-rename-dialog"))
    } catch {}
  }

  return (
    <header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-12 shrink-0 items-center gap-3 border-b transition-[width,height] ease-linear">
      <div className="flex w-full items-center justify-between gap-3 px-4 lg:gap-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <SidebarTrigger className="-ml-1" />
          {pathname === "/kanban" && (
            <div className="ml-2 flex items-center gap-3">
              <button
                type="button"
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors ${
                  view === "list"
                    ? "border-primary font-semibold text-primary"
                    : "border-transparent font-medium text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => handleViewChange("list")}
              >
                <ListIcon className="h-4 w-4" />
                Lista
              </button>
              <button
                type="button"
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors ${
                  view === "board"
                    ? "border-primary font-semibold text-primary"
                    : "border-transparent font-medium text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => handleViewChange("board")}
              >
                <KanbanSquare className="h-4 w-4" />
                Board
              </button>
              <button
                type="button"
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors ${
                  view === "calendar"
                    ? "border-primary font-semibold text-primary"
                    : "border-transparent font-medium text-slate-700 hover:text-slate-900"
                }`}
                onClick={() => handleViewChange("calendar")}
              >
                <CalendarDays className="h-4 w-4" />
                Calendar
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          {pathname === "/kanban" && (
            <>
              <div className="w-[360px] max-w-[40vw]">
                <Select
                  value={selectedBoardId || ""}
                  onValueChange={handleSelectBoard}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um board" />
                  </SelectTrigger>
                  <SelectContent>
                    {boards.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={handleOpenRenameStages}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleOpenNewProject}>
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar novo Projeto
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleOpenRenameStages} disabled={!selectedBoardId}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Renomear estágios
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleDeleteBoard}
                    disabled={!selectedBoardId}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Deletar board
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="h-8 w-8"
          >
            {mounted && (isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />)}
            <span className="sr-only">Alternar modo</span>
          </Button>
          <ThemeSelector />
        </div>
      </div>
    </header>
  )
}
