'use client';

import React, { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { formatCurrency } from '@/lib/utils';

import { useFinancial } from '@/store/useFinancial';
import { IFinancialTransaction, TTransactionType, TTransactionCategory } from '@/store/useFinancial/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Edit, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface ITransactionsTableProps {
  transactions: IFinancialTransaction[];
  onEdit: (transaction: IFinancialTransaction) => void;
}

export function TransactionsTable({ transactions, onEdit }: ITransactionsTableProps) {
  const { deleteTransaction, loading } = useFinancial();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    setTransactionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (transactionToDelete) {
      await deleteTransaction(transactionToDelete);
      setDeleteDialogOpen(false);
      setTransactionToDelete(null);
    }
  };

  const getTypeConfig = (type: TTransactionType) => {
    if (type === 'INCOME') {
      return {
        icon: ArrowUpCircle,
        color: 'text-green-600',
        badge: 'bg-green-50 text-green-700',
        label: 'Entrada',
      };
    }
    return {
      icon: ArrowDownCircle,
      color: 'text-red-600',
      badge: 'bg-red-50 text-red-700',
      label: 'Saída',
    };
  };

  const getCategoryLabel = (category: TTransactionCategory) => {
    const labels: Record<TTransactionCategory, string> = {
      ORDER: 'Pedido',
      MANUAL: 'Manual',
      EXPENSE: 'Gasto',
      OTHER: 'Outros',
    };
    return labels[category] || category;
  };

  const formatDate = (timestamp: any) => {
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, 'dd/MM/yyyy', { locale: ptBR });
    } catch {
      return 'Data inválida';
    }
  };

  if (!transactions || transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center text-muted-foreground">
            Nenhuma transação encontrada para o período selecionado
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Transações ({transactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => {
                  const typeConfig = getTypeConfig(transaction.type);
                  const Icon = typeConfig.icon;

                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDate(transaction.date)}</TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${typeConfig.color}`} />
                          <Badge variant="outline" className={typeConfig.badge}>
                            {typeConfig.label}
                          </Badge>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary">{getCategoryLabel(transaction.category)}</Badge>
                      </TableCell>

                      <TableCell>
                        <div className="max-w-[200px] truncate" title={transaction.description}>
                          {transaction.description}
                        </div>
                      </TableCell>

                      <TableCell className={`text-right font-medium ${typeConfig.color}`}>
                        {transaction.type === 'EXPENSE' ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(transaction)}
                            disabled={loading.deleteTransaction}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(transaction.id!)}
                            disabled={loading.deleteTransaction}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} disabled={loading.deleteTransaction}>
              {loading.deleteTransaction ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
