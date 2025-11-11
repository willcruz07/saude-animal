import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { useOrders } from '@/store/useOrders';
import { TViewMode, TDisplayMode } from '@/store/useOrders/types';
import { Settings, Truck, Package, Eye, List, ExternalLink } from 'lucide-react';

interface IProps {
  className?: string;
}

export function OrderSettings({ className }: IProps) {
  const router = useRouter();
  const { viewMode, displayMode, setViewMode, setDisplayMode } = useOrders();
  const [tempViewMode, setTempViewMode] = useState<TViewMode>(viewMode);
  const [tempDisplayMode, setTempDisplayMode] = useState<TDisplayMode>(displayMode);
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = () => {
    setViewMode(tempViewMode);
    setDisplayMode(tempDisplayMode);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempViewMode(viewMode);
    setTempDisplayMode(displayMode);
    setIsOpen(false);
  };

  const openKDS = () => {
    router.push('/pedidos/kds');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={className}
          onClick={() => {
            setTempViewMode(viewMode);
            setTempDisplayMode(displayMode);
          }}
        >
          <Settings className="mr-2 h-4 w-4" />
          Configurações
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Configurações da Tela de Pedidos</DialogTitle>
          <DialogDescription>Configure a visualização e funcionalidades dos pedidos.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <RadioGroup
            value={tempViewMode}
            onValueChange={(value) => setTempViewMode(value as TViewMode)}
            className="space-y-3"
          >
            <div>
              <Card
                className={`cursor-pointer transition-colors ${tempViewMode === 'basic' ? 'ring-2 ring-primary' : ''}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="basic" id="basic" />
                    <Package className="h-4 w-4 text-primary" />
                    <Label htmlFor="basic" className="cursor-pointer font-medium">
                      Modo Básico
                    </Label>
                  </div>
                </CardHeader>
                <CardContent className="pb-2 pt-0">
                  <CardDescription className="text-xs">
                    Ideal para estabelecimentos que fazem apenas retirada no local ou têm entrega própria.
                  </CardDescription>
                  <div className="mt-1 text-xs text-muted-foreground">
                    <strong>Colunas:</strong> Solicitados → Em Preparo → Finalizados → Cancelados
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card
                className={`cursor-pointer transition-colors ${tempViewMode === 'delivery' ? 'ring-2 ring-primary' : ''}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Truck className="h-4 w-4 text-primary" />
                    <Label htmlFor="delivery" className="cursor-pointer font-medium">
                      Modo Entrega Completo
                    </Label>
                  </div>
                </CardHeader>
                <CardContent className="pb-2 pt-0">
                  <CardDescription className="text-xs">
                    Ideal para estabelecimentos que trabalham com entregadores e precisam acompanhar todo o processo de
                    entrega.
                  </CardDescription>
                  <div className="mt-1 text-xs text-muted-foreground">
                    <strong>Colunas:</strong> Solicitados → Em Preparo → Finalizados → Aguardando Motoboy → Rota de
                    Entrega → Entregue → Cancelados
                  </div>
                </CardContent>
              </Card>
            </div>
          </RadioGroup>

          {/* Modo de Exibição */}
          <div>
            <h4 className="mb-3 text-sm font-medium">Modo de Exibição dos Pedidos</h4>
            <RadioGroup
              value={tempDisplayMode}
              onValueChange={(value) => setTempDisplayMode(value as TDisplayMode)}
              className="space-y-3"
            >
              <div>
                <Card
                  className={`cursor-pointer transition-colors ${tempDisplayMode === 'complete' ? 'ring-2 ring-primary' : ''}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="complete" id="complete" />
                      <Eye className="h-4 w-4 text-primary" />
                      <Label htmlFor="complete" className="cursor-pointer font-medium">
                        Exibição Completa
                      </Label>
                    </div>
                    <CardDescription className="mt-1 text-xs">
                      Mostra todos os detalhes: cliente, valores, observações e informações completas.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>

              <div>
                <Card
                  className={`cursor-pointer transition-colors ${tempDisplayMode === 'summary' ? 'ring-2 ring-primary' : ''}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="summary" id="summary" />
                      <List className="h-4 w-4 text-primary" />
                      <Label htmlFor="summary" className="cursor-pointer font-medium">
                        Exibição Resumida
                      </Label>
                    </div>
                    <CardDescription className="mt-1 text-xs">
                      Foco na produção: apenas itens, quantidades e informações essenciais para a cozinha.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </RadioGroup>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-medium">Tela de Produção (KDS)</h4>
            <Card className="cursor-pointer transition-colors hover:bg-gray-50" onClick={openKDS}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ExternalLink className="h-4 w-4 text-primary" />
                    <Label className="cursor-pointer font-medium">Abrir Tela KDS</Label>
                  </div>
                  <ExternalLink className="h-4 w-4 text-gray-400" />
                </div>
                <CardDescription className="mt-1 text-xs">
                  Abre uma nova aba em tela cheia ideal para monitores da cozinha/produção.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Configurações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
