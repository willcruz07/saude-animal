import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

import { useCustomer } from '@/store/useCustomers';
import { ICustomer } from '@/store/useCustomers/types';
import { useOrders } from '@/store/useOrders';
import { IOrderItem } from '@/store/useOrders/types';
import { Trash2, Plus, Search } from 'lucide-react';

interface IProps {
  onClose(): void;
  isVisible: boolean;
}

export function NewOrder({ onClose, isVisible }: IProps) {
  const { addOrder } = useOrders();
  const { customers } = useCustomer();

  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);
  const [orderItems, setOrderItems] = useState<IOrderItem[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [observations, setObservations] = useState('');
  const [estimatedTime, setEstimatedTime] = useState<number | undefined>();
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);

  const [productSearch, setProductSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  const resetForm = () => {
    setSelectedCustomer(null);
    setOrderItems([]);
    setDeliveryMethod('pickup');
    setPaymentMethod('');
    setObservations('');
    setEstimatedTime(undefined);
    setDeliveryFee(0);
    setDiscount(0);
    setProductSearch('');
    setCustomerSearch('');
  };

  useEffect(() => {
    if (isVisible) {
      resetForm();
    }
  }, [isVisible]);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(customerSearch.toLowerCase()) || customer.phone.includes(customerSearch),
  );



  const updateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setOrderItems((items) => items.filter((item) => item.productId !== productId));
    } else {
      setOrderItems((items) =>
        items.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity,
                totalPrice: quantity * item.unitPrice,
              }
            : item,
        ),
      );
    }
  };

  const removeItem = (productId: string) => {
    setOrderItems((items) => items.filter((item) => item.productId !== productId));
  };

  const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const total = subtotal + deliveryFee - discount;

  const handleSubmit = useCallback(() => {
    if (!selectedCustomer || orderItems.length === 0) {
      alert('Por favor, selecione um cliente e adicione pelo menos um item ao pedido.');
      return;
    }

    const orderData = {
      customer: selectedCustomer,
      items: orderItems,
      subtotal,
      deliveryFee: deliveryMethod === 'delivery' ? deliveryFee : undefined,
      discount: discount > 0 ? discount : undefined,
      total,
      paymentMethod: paymentMethod || undefined,
      deliveryMethod,
      estimatedTime,
      observations: observations || undefined,
    };

    addOrder(orderData as any);
    onClose();
  }, [
    selectedCustomer,
    orderItems,
    subtotal,
    deliveryFee,
    discount,
    total,
    paymentMethod,
    deliveryMethod,
    estimatedTime,
    observations,
    addOrder,
    onClose,
  ]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <Dialog open={isVisible} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>Novo Pedido</DialogTitle>
          <DialogDescription>Crie um novo pedido selecionando um cliente e adicionando produtos.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 overflow-hidden lg:grid-cols-2">
          {/* Lado Esquerdo - Seleção de Cliente e Produtos */}
          <div className="space-y-4">
            {/* Seleção de Cliente */}
            <div className="space-y-2">
              <Label>Cliente</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar cliente por nome ou telefone..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              {customerSearch && (
                <ScrollArea className="h-32 rounded-md border">
                  <div className="space-y-1 p-2">
                    {filteredCustomers.map((customer) => (
                      <div
                        key={customer.id}
                        className="cursor-pointer rounded p-2 text-sm hover:bg-accent"
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setCustomerSearch('');
                        }}
                      >
                        <div className="font-medium">{customer.name}</div>
                        <div className="text-muted-foreground">{customer.phone}</div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
              {selectedCustomer && (
                <div className="rounded-md border bg-muted p-3">
                  <div className="font-medium">{selectedCustomer.name}</div>
                  <div className="text-sm text-muted-foreground">{selectedCustomer.phone}</div>
                  <div className="text-sm text-muted-foreground">
                    {selectedCustomer.address.street}, {selectedCustomer.address.neighborhood}
                  </div>
                </div>
              )}
            </div>

            {/* Seleção de Produtos */}
            <div className="space-y-2">
              <Label>Adicionar Produtos</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              {/* {productSearch && (
                <ScrollArea className="h-40 rounded-md border">
                  <div className="space-y-1 p-2">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex cursor-pointer items-center justify-between rounded p-2 text-sm hover:bg-accent"
                        onClick={() => addProductToOrder(product)}
                      >
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-muted-foreground">{formatCurrency(product.amount)}</div>
                        </div>
                        <Plus className="h-4 w-4" />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )} */}
            </div>

            {/* Configurações do Pedido */}
            <div className="space-y-4">
              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Entrega</Label>
                  <Select
                    value={deliveryMethod}
                    onValueChange={(value: 'pickup' | 'delivery') => setDeliveryMethod(value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pickup">Retirada</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tempo Estimado (min)</Label>
                  <Input
                    type="number"
                    placeholder="30"
                    value={estimatedTime || ''}
                    onChange={(e) => setEstimatedTime(Number(e.target.value) || undefined)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Método de Pagamento</Label>
                <Input
                  placeholder="Ex: Dinheiro, PIX, Cartão..."
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Observações especiais do pedido..."
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Lado Direito - Resumo do Pedido */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Itens do Pedido</Label>
              <ScrollArea className="h-64 rounded-md border">
                <div className="space-y-3 p-4">
                  {orderItems.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">Nenhum item adicionado</div>
                  ) : (
                    orderItems.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between space-x-2">
                        <div className="flex-1">
                          <div className="text-sm font-medium">{item.product.name}</div>
                          <div className="text-xs text-muted-foreground">{formatCurrency(item.unitPrice)} cada</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateItemQuantity(item.productId, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateItemQuantity(item.productId, item.quantity + 1)}
                          >
                            +
                          </Button>
                          <div className="w-20 text-right text-sm font-medium">{formatCurrency(item.totalPrice)}</div>
                          <Button variant="ghost" size="sm" onClick={() => removeItem(item.productId)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Valores adicionais */}
            {deliveryMethod === 'delivery' && (
              <div className="space-y-2">
                <Label>Taxa de Entrega</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(Number(e.target.value) || 0)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Desconto</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0,00"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value) || 0)}
              />
            </div>

            {/* Resumo dos valores */}
            <div className="space-y-2 rounded-md border bg-muted p-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {deliveryMethod === 'delivery' && deliveryFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Taxa de Entrega:</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Desconto:</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedCustomer || orderItems.length === 0}>
            Criar Pedido
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
