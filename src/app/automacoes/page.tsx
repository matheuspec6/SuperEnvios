"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Plus, 
  Trash2, 
  Edit, 
  MoreHorizontal 
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { automationService, type Automation } from "@/features/automations/services/automation.service"

export default function AutomationsPage() {
  const router = useRouter()
  const [automations, setAutomations] = React.useState<Automation[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [newName, setNewName] = React.useState("")
  const [newDescription, setNewDescription] = React.useState("")

  const loadAutomations = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await automationService.getAutomations()
      setAutomations(data)
    } catch (e: any) {
      toast.error(e.message || "Erro ao carregar automações")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadAutomations()
  }, [loadAutomations])

  const handleCreate = async () => {
    if (!newName.trim()) {
      toast.error("Nome é obrigatório")
      return
    }
    try {
      const created = await automationService.createAutomation(newName, newDescription)
      setAutomations(prev => [created, ...prev])
      setIsCreateOpen(false)
      setNewName("")
      setNewDescription("")
      toast.success("Automação criada com sucesso")
      router.push(`/automacoes/${created.id}`)
    } catch (e: any) {
      toast.error(e.message || "Erro ao criar automação")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta automação?")) return
    try {
      await automationService.deleteAutomation(id)
      setAutomations(prev => prev.filter(a => a.id !== id))
      toast.success("Automação excluída")
    } catch (e: any) {
      toast.error(e.message || "Erro ao excluir automação")
    }
  }

  const handleToggle = async (id: string, checked: boolean) => {
    // Optimistic update
    setAutomations(prev => prev.map(a => a.id === id ? { ...a, is_active: checked } : a))
    try {
      await automationService.toggleAutomation(id, checked)
    } catch (e: any) {
      toast.error(e.message || "Erro ao atualizar status")
      // Revert
      setAutomations(prev => prev.map(a => a.id === id ? { ...a, is_active: !checked } : a))
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold md:text-2xl">Automação</h1>
          <p className="text-sm text-muted-foreground">
            A automação pode substituir e simplificar processos existentes que requerem esforço manual.
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar regra de automação
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Automação</DialogTitle>
              <DialogDescription>
                Crie uma nova regra de automação para seus processos.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Mover para Recolha"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Descrição opcional"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate}>Criar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : automations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Nenhuma automação encontrada.
                </TableCell>
              </TableRow>
            ) : (
              automations.map((automation) => (
                <TableRow key={automation.id}>
                  <TableCell className="font-medium">{automation.name}</TableCell>
                  <TableCell>{automation.description || "-"}</TableCell>
                  <TableCell>
                    <Switch
                      checked={automation.is_active}
                      onCheckedChange={(checked) => handleToggle(automation.id, checked)}
                    />
                  </TableCell>
                  <TableCell>
                    {format(new Date(automation.created_at), "MMM d, yyyy", { locale: ptBR })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/automacoes/${automation.id}`)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDelete(automation.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
