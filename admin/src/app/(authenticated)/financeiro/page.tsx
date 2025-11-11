'use client';

import React, { useEffect, useState } from 'react';

import { MainContainer } from '@/components/MainContainer';
import { Button } from '@/components/ui/button';

import { useFinancial } from '@/store/useFinancial';
import { IFinancialTransaction } from '@/store/useFinancial/types';
import { Plus, RefreshCw } from 'lucide-react';

import { FinancialChart } from './components/FinancialChart';
import { FinancialFilters } from './components/FinancialFilters';
import { FinancialSummary } from './components/FinancialSummary';
import { ModalTransaction } from './components/ModalTransaction';
import { TransactionsTable } from './components/TransactionsTable';

export default function FinanceiroPage() {
  const { transactions, summary, chartData, getTransactions, getSummary, getChartData, loading, clearState } =
    useFinancial();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<IFinancialTransaction | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      await getTransactions();
      await getSummary();
      await getChartData();
    };

    loadInitialData();

    return () => {
      clearState();
    };
  }, [getTransactions, getSummary, getChartData, clearState]);

  const handleRefresh = async () => {
    await getTransactions();
    await getSummary();
    await getChartData();
  };

  const handleNewTransaction = () => {
    setEditingTransaction(null);
    setModalOpen(true);
  };

  const handleEditTransaction = (transaction: IFinancialTransaction) => {
    setEditingTransaction(transaction);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTransaction(null);
  };

  const isLoading = loading.getTransactions || loading.getSummary;

  return (
    <MainContainer>
      <div className="space-y-6 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
            <p className="text-muted-foreground">Gerencie suas entradas e saídas financeiras</p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>

            <Button onClick={handleNewTransaction}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Transação
            </Button>
          </div>
        </div>

        <FinancialFilters />

        <FinancialSummary summary={summary} />

        <FinancialChart data={chartData} height={350} />

        <TransactionsTable transactions={transactions} onEdit={handleEditTransaction} />

        <ModalTransaction
          isOpen={modalOpen}
          onClose={handleCloseModal}
          editData={
            editingTransaction
              ? {
                  id: editingTransaction.id!,
                  type: editingTransaction.type,
                  category: editingTransaction.category,
                  amount: editingTransaction.amount,
                  description: editingTransaction.description,
                  date: editingTransaction.date.toDate(),
                }
              : null
          }
        />
      </div>
    </MainContainer>
  );
}
