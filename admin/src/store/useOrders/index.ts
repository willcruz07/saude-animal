import { dbFirestore } from '@/services/firebase/client-settings';

import { FIREBASE } from '@/paths';
import { addDoc, collection, Timestamp, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { v4 as uuid } from 'uuid';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { setLoadingState, setErrorState } from '../helpers/setStates';
import { useAuth } from '../useAuth';
import {
  defaultOrdersColumns,
  defaultBasicColumns,
  defaultDeliveryColumns,
  TActions,
  TStates,
  TOrderStatus,
  TViewMode,
  TDisplayMode,
  IOrder,
} from './types';

export const useOrders = create<TStates & TActions>()(
  persist(
    (set) => ({
      orders: [],
      draggedOrder: null,
      columns: defaultOrdersColumns,
      viewMode: 'basic' as TViewMode,
      displayMode: 'complete' as TDisplayMode,
      loading: {} as TStates['loading'],
      errors: {} as TStates['errors'],

      addColumn({ title }) {
        set((prevState) => ({
          columns: [...prevState.columns, { id: uuid(), title }],
        }));
      },
      setColumns(newColumns) {
        set({ columns: newColumns });
      },
      removeColumn(id) {
        set((prevState) => ({
          columns: prevState.columns.filter((column) => column.id !== id),
        }));
      },
      updateColumns({ id, title }) {
        set((prevState) => ({
          columns: prevState.columns.map((column) => (column.id === id ? { ...column, title: title } : column)),
        }));
      },

      updateOrder() {
        // set((prevState) => ({
        //   orders: prevState.orders.map((order) => (order.id === orderId ? { ...order, ...orderData } : order)),
        // }));
      },

      async addOrder(orderData) {
        const currentUser = useAuth.getState().currentUser;

        if (!currentUser?.companyRef?.id) {
          throw new Error('Usuário não vinculado a empresa');
        }
        const companyId = currentUser.companyRef.id;
        const orderNumber = `#${Date.now().toString().slice(-6)}`;
        const now = Timestamp.now();

        const newOrder: Omit<IOrder, 'id'> = {
          ...orderData,
          orderNumber,
          status: 'PENDING' as TOrderStatus,
          createdAt: now,
          updatedAt: now,
        };

        await addDoc(collection(dbFirestore, FIREBASE.COLLECTIONS.ORDERS(companyId)), newOrder);

        // set((prevState) => ({
        //   orders: [newOrder, ...prevState.orders],
        // }));
      },

      removeOrder(id) {
        set((prevState) => ({
          orders: prevState.orders.filter((order) => order.id !== id),
        }));
      },

      setOrder(newOrders) {
        set({ orders: newOrders });
      },

      async updateOrderStatus(orderId, status) {
        const currentUser = useAuth.getState().currentUser;

        if (!currentUser?.companyRef?.id) {
          setErrorState(useOrders, 'updateOrderStatus', 'Usuário não vinculado a empresa');
          return;
        }

        try {
          setLoadingState(useOrders, 'updateOrderStatus', true);

          const orderDoc = doc(dbFirestore, FIREBASE.COLLECTIONS.ORDERS(currentUser.companyRef.id), orderId);

          await updateDoc(orderDoc, {
            status,
            updatedAt: Timestamp.now(),
          });

          // Encontrar o pedido atualizado
          const updatedOrder = useOrders.getState().orders.find((order) => order.id === orderId);

          set((prevState) => ({
            orders: prevState.orders.map((order) =>
              order.id === orderId ? { ...order, status, updatedAt: Timestamp.now() } : order,
            ),
          }));

          // Registrar entrada financeira quando o pedido for finalizado
          if ((status === 'FINISHED' || status === 'DELIVERED') && updatedOrder) {
            try {
              const { useFinancial } = await import('../useFinancial');
              const { registerOrderIncome } = useFinancial.getState();

              await registerOrderIncome(orderId, updatedOrder.total, Timestamp.now());
            } catch (financialError) {
              console.warn('Erro ao registrar entrada financeira:', financialError);
            }
          }

          setLoadingState(useOrders, 'updateOrderStatus', false);
        } catch (error) {
          setErrorState(useOrders, 'updateOrderStatus', (error as Error).message);
          setLoadingState(useOrders, 'updateOrderStatus', false);
          throw error;
        }
      },

      setViewMode(mode) {
        const columns = mode === 'delivery' ? defaultDeliveryColumns : defaultBasicColumns;
        set({ viewMode: mode, columns });
      },

      setDisplayMode(mode) {
        set({ displayMode: mode });
      },

      dragOrder(id) {
        set({ draggedOrder: id });
      },

      listenerOrders() {
        const currentUser = useAuth.getState().currentUser;

        if (!currentUser?.companyRef?.id) {
          setErrorState(useOrders, 'listenerOrders', 'Usuário não vinculado a empresa');
          return () => {};
        }

        setLoadingState(useOrders, 'listenerOrders', true);

        const ordersRef = collection(dbFirestore, FIREBASE.COLLECTIONS.ORDERS(currentUser.companyRef.id));

        const unsubscribe = onSnapshot(
          ordersRef,
          (snapshot) => {
            const orders: Array<IOrder> = [];
            snapshot.forEach((doc) => {
              const orderData = doc.data();
              const order: IOrder = {
                id: doc.id,
                orderNumber: orderData.orderNumber || '',
                customer: orderData.customer || {},
                items: orderData.items || [],
                subtotal: orderData.subtotal || 0,
                deliveryFee: orderData.deliveryFee || 0,
                discount: orderData.discount || 0,
                total: orderData.total || 0,
                status: orderData.status || 'PENDING',
                scheduleOrder: orderData.scheduleOrder || null,
                paymentMethod: orderData.paymentMethod || '',
                deliveryMethod: orderData.deliveryMethod || 'pickup',
                estimatedTime: orderData.estimatedTime || 0,
                observations: orderData.observations || '',
                createdAt: orderData.createdAt || Timestamp.now(),
                updatedAt: orderData.updatedAt || Timestamp.now(),
                deliveryInfo: orderData.deliveryInfo || undefined,
              };
              orders.push(order);
            });

            // Ordenar pedidos por data de criação (mais recente primeiro)
            orders.sort((a, b) => {
              const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt as unknown as string);
              const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt as unknown as string);
              return dateB.getTime() - dateA.getTime();
            });

            set({ orders });
            setLoadingState(useOrders, 'listenerOrders', false);
          },
          (error) => {
            setErrorState(useOrders, 'listenerOrders', (error as Error).message);
            setLoadingState(useOrders, 'listenerOrders', false);
          },
        );

        return unsubscribe;
      },
    }),
    {
      name: 'orders-store',
      skipHydration: false,
      partialize: (state) => ({
        viewMode: state.viewMode,
        displayMode: state.displayMode,
      }),
    },
  ),
);
