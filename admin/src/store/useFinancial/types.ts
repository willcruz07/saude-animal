import { Timestamp } from 'firebase/firestore';

export type TTransactionType = 'INCOME' | 'EXPENSE';

export type TTransactionCategory =
  | 'ORDER' // Pedidos finalizados
  | 'MANUAL' // Entrada/saída manual
  | 'EXPENSE' // Gastos gerais
  | 'OTHER'; // Outros

export interface IFinancialTransaction {
  id?: string;
  type: TTransactionType;
  category: TTransactionCategory;
  amount: number;
  description: string;
  date: Timestamp;
  orderId?: string; // Referência ao pedido (quando aplicável)
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface IFinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionsCount: number;
}

export interface IFinancialFilter {
  startDate?: Date | null;
  endDate?: Date | null;
  type?: TTransactionType | 'ALL';
  category?: TTransactionCategory | 'ALL';
}

export interface IChartData {
  date: string;
  income: number;
  expense: number;
  balance: number;
}

export interface IState {
  transactions: IFinancialTransaction[];
  summary: IFinancialSummary;
  chartData: IChartData[];
  filter: IFinancialFilter;
  loading: Record<string, boolean>;
  errors: Record<string, string | null>;
}

export interface IActions {
  // Transações
  setTransaction: (data: Omit<IFinancialTransaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, data: Partial<IFinancialTransaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  // Busca e filtros
  getTransactions: (filter?: IFinancialFilter) => Promise<void>;
  getSummary: (filter?: IFinancialFilter) => Promise<void>;
  getChartData: (filter?: IFinancialFilter) => Promise<void>;

  // Filtros
  setFilter: (filter: Partial<IFinancialFilter>) => void;
  clearFilter: () => void;

  // Integração com pedidos
  registerOrderIncome: (orderId: string, amount: number, date: Timestamp) => Promise<void>;

  // Utils
  clearState: () => void;
}

export type TFinancialStore = IState & IActions;
