import React, { memo } from 'react';
import { Handle, Position, NodeProps, NodeToolbar } from '@xyflow/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Zap, MessageSquare, ArrowRight, Smartphone, Pencil, Trash2, Bell } from 'lucide-react';

export type AutomationNodeData = {
  label: string;
  type: 'trigger' | 'action';
  triggerType?: 'message_viewed' | 'message_replied';
  actionType?: 'move_card' | 'send_message' | 'send_notification';
  config?: any;
  details?: string;
  subDetails?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  ports?: Array<{ id: string; label: string; type: 'source' | 'target' }>;
  index?: number; // Added index
};

const AutomationNode = ({ data, selected }: NodeProps<any>) => {
  const isTrigger = data.type === 'trigger';
  const hasPorts = data.ports && data.ports.length > 0;
  
  return (
    <>
      <NodeToolbar isVisible={selected} position={Position.Top}>
        <div className="flex gap-2 bg-background border rounded-md p-1 shadow-sm">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-muted" 
            onClick={data.onEdit}
            title="Editar"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" 
            onClick={data.onDelete}
            title="Excluir"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </NodeToolbar>

      <Card className={`min-w-[250px] shadow-md border-2 transition-colors ${selected ? 'border-primary' : 'border-transparent hover:border-primary/50'}`}>
        {!isTrigger && (
            <Handle
            type="target"
            position={Position.Left}
            className={isTrigger ? '!bg-transparent !border-0' : ''}
            isConnectable={!isTrigger}
            />
        )}
        
        <CardHeader className="p-3 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Badge variant={isTrigger ? "default" : "secondary"} className="mb-2">
                {isTrigger ? "Gatilho" : "Ação"}
                </Badge>
                {data.index !== undefined && !isTrigger && (
                    <span className="text-[10px] text-muted-foreground font-mono mb-2">#{data.index}</span>
                )}
            </div>
            {data.actionType === 'send_message' && <MessageSquare className="h-4 w-4 text-muted-foreground" />}
            {data.actionType === 'move_card' && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
            {data.actionType === 'send_notification' && <Bell className="h-4 w-4 text-blue-500" />}
            {isTrigger && <Zap className="h-4 w-4 text-yellow-500" />}
          </div>
          {/* Removed duplicate title. Badge already indicates type. Use details as main title if available */}
          <CardTitle className="text-sm font-medium leading-none">
            {data.details || data.label}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-3 pt-2">
          <div className="text-xs text-muted-foreground space-y-1">
            {/* If details is used as title, don't repeat it here unless different */}
            {data.details && data.details !== data.label && <p className="font-medium text-foreground">{data.label}</p>}
            {data.subDetails && <p className="mt-1">{data.subDetails}</p>}
          
          {data.config?.message && !hasPorts && (
            <div className="mt-2 p-2 bg-muted rounded-md text-xs italic border-l-2 border-primary">
              "{data.config.message.length > 50 ? data.config.message.substring(0, 50) + '...' : data.config.message}"
            </div>
          )}
          
          {data.config?.message && hasPorts && (
            <div className="mt-2 mb-4 p-2 bg-muted rounded-md text-xs italic border-l-2 border-primary">
              "{data.config.message.length > 50 ? data.config.message.substring(0, 50) + '...' : data.config.message}"
            </div>
          )}

          {hasPorts && (
              <div className="flex flex-col gap-2 relative border-t pt-2 mt-2">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Respostas</span>
                  <div className="flex flex-col gap-2">
                  {data.ports?.map((port: any) => (
                      <div key={port.id} className="relative flex items-center justify-between h-9 bg-secondary/20 rounded-md px-3 border border-transparent hover:border-primary/20 transition-all group">
                          <span className="text-xs font-medium truncate max-w-[180px]" title={port.label}>
                              {port.label}
                          </span>
                          <div className="flex items-center">
                            <Handle
                                type="source"
                                position={Position.Right}
                                id={port.id}
                                isConnectable={true}
                                style={{ top: '50%', right: -6, width: '10px', height: '10px' }}
                                className="!bg-primary/80 group-hover:!bg-primary transition-colors !border-2 !border-background shadow-sm"
                            />
                          </div>
                      </div>
                  ))}
                  </div>
              </div>
          )}
        </div>
      </CardContent>

      {!hasPorts && !isTrigger && (
          <Handle
            type="source"
            position={Position.Right}
            isConnectable={true}
          />
      )}
      {!hasPorts && isTrigger && (
          <Handle
            type="source"
            position={Position.Right}
            isConnectable={true}
          />
      )}
    </Card>
  </>
);
};

export default memo(AutomationNode);
