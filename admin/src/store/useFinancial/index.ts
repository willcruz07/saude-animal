import { dbFirestore } from '@/services/firebase/client-settings';

import { setLoadingState } from '@/store/helpers/setStates';
import { useAuth } from '@/store/useAuth';
import { startOfDay, endOfDay, format } from 'date-fns';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { create } from 'zustand';

import { TFinancialStore, IFinancialTransaction, IChartData } from './types';

const initialState = {
  transactions: [],
  summary: {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionsCount: 0,
  },
  chartData: [],
  filter: {
    startDate: null,
    endDate: null,
    type: 'ALL' as const,
    category: 'ALL' as const,
  },
  loading: {},
  errors: {},
};

export const useFinancial = create<TFinancialStore>((set, get) => ({
  ...initialState,

  // Criar/Editar transação
  async setTransaction(data) {
    const { currentUser } = useAuth.getState();

    if (!currentUser?.companyRef?.id) {
      throw new Error('Usuário não autenticado');
    }

    const basePath = `companies/${currentUser.companyRef.id}/financial_transactions`;

    setLoadingState(useFinancial, 'setTransaction', true);
    try {
      const transactionData = {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = collection(dbFirestore, basePath);
      await addDoc(docRef, transactionData);

      // Recarregar dados
      await get().getTransactions();
      await get().getSummary();
      await get().getChartData();
    } finally {
      setLoadingState(useFinancial, 'setTransaction', false);
    }
  },

  // Atualizar transação
  async updateTransaction(id, data) {
    const { currentUser } = useAuth.getState();

    if (!currentUser?.companyRef?.id) {
      throw new Error('Usuário não autenticado');
    }

    const basePath = `companies/${currentUser.companyRef.id}/financial_transactions`;

    setLoadingState(useFinancial, 'updateTransaction', true);
    try {
      const docRef = doc(dbFirestore, `${basePath}/${id}`);
      await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });

      // Recarregar dados
      await get().getTransactions();
      await get().getSummary();
      await get().getChartData();
    } finally {
      setLoadingState(useFinancial, 'updateTransaction', false);
    }
  },

  // Deletar transação
  async deleteTransaction(id) {
    const { currentUser } = useAuth.getState();

    if (!currentUser?.companyRef?.id) {
      throw new Error('Usuário não autenticado');
    }

    const basePath = `companies/${currentUser.companyRef.id}/financial_transactions`;

    setLoadingState(useFinancial, 'deleteTransaction', true);
    try {
      const docRef = doc(dbFirestore, `${basePath}/${id}`);
      await deleteDoc(docRef);

      // Recarregar dados
      await get().getTransactions();
      await get().getSummary();
      await get().getChartData();
    } finally {
      setLoadingState(useFinancial, 'deleteTransaction', false);
    }
  },

  // Buscar transações
  async getTransactions(filter) {
    const { currentUser } = useAuth.getState();

    if (!currentUser?.companyRef?.id) {
      return;
    }

    const currentFilter = filter || get().filter;
    const basePath = `companies/${currentUser.companyRef.id}/financial_transactions`;

    setLoadingState(useFinancial, 'getTransactions', true);
    try {
      const queryConstraints = [orderBy('date', 'desc')];

      // Filtro por data
      if (currentFilter.startDate) {
        queryConstraints.push(where('date', '>=', Timestamp.fromDate(startOfDay(currentFilter.startDate))) as any);
      }
      if (currentFilter.endDate) {
        queryConstraints.push(where('date', '<=', Timestamp.fromDate(endOfDay(currentFilter.endDate))) as any);
      }

      // Filtro por tipo
      if (currentFilter.type && currentFilter.type !== 'ALL') {
        queryConstraints.push(where('type', '==', currentFilter.type) as any);
      }

      // Filtro por categoria
      if (currentFilter.category && currentFilter.category !== 'ALL') {
        queryConstraints.push(where('category', '==', currentFilter.category) as any);
      }

      const q = query(collection(dbFirestore, basePath), ...queryConstraints);
      const querySnapshot = await getDocs(q);

      const transactions: IFinancialTransaction[] = [];
      querySnapshot.forEach((doc) => {
        transactions.push({
          id: doc.id,
          ...doc.data(),
        } as IFinancialTransaction);
      });

      set({ transactions });
    } finally {
      setLoadingState(useFinancial, 'getTransactions', false);
    }
  },

  // Calcular resumo
  async getSummary() {
    // Se já temos as transações carregadas com o mesmo filtro, calcular localmente
    const { transactions } = get();

    const totalIncome = transactions.filter((t) => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions.filter((t) => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);

    set({
      summary: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        transactionsCount: transactions.length,
      },
    });
  },

  // Gerar dados do gráfico
  async getChartData() {
    const { transactions } = get();

    // Agrupar por data
    const groupedData: Record<string, { income: number; expense: number }> = {};

    transactions.forEach((transaction) => {
      const dateKey = format(transaction.date.toDate(), 'yyyy-MM-dd');

      if (!groupedData[dateKey]) {
        groupedData[dateKey] = { income: 0, expense: 0 };
      }

      if (transaction.type === 'INCOME') {
        groupedData[dateKey].income += transaction.amount;
      } else {
        groupedData[dateKey].expense += transaction.amount;
      }
    });

    // Converter para array ordenado
    const chartData: IChartData[] = Object.entries(groupedData)
      .map(([date, data]) => ({
        date,
        income: data.income,
        expense: data.expense,
        balance: data.income - data.expense,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    set({ chartData });
  },

  // Registrar entrada de pedido
  async registerOrderIncome(orderId, amount, date) {
    await get().setTransaction({
      type: 'INCOME',
      category: 'ORDER',
      amount,
      description: `Pedido #${orderId}`,
      date,
      orderId,
    });
  },

  // Definir filtro
  setFilter(filter) {
    set((state) => ({
      filter: { ...state.filter, ...filter },
    }));
  },

  // Limpar filtro
  clearFilter() {
    set({
      filter: {
        startDate: null,
        endDate: null,
        type: 'ALL',
        category: 'ALL',
      },
    });
  },

  // Limpar estado
  clearState() {
    set(initialState);
  },
}));
