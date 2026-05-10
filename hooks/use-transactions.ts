import { useEffect, useState, useCallback } from 'react';
import { TransactionStorage, type Transaction } from '@/lib/transaction-storage';

/**
 * React hook for managing transactions with persistent AsyncStorage
 * Wraps TransactionStorage service for use in components
 */
export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load transactions on mount
  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await TransactionStorage.loadTransactions();
      setTransactions(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load transactions';
      setError(errorMessage);
      console.error('Error loading transactions:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTransaction = useCallback(
    async (transaction: Omit<Transaction, 'id'>) => {
      try {
        setError(null);
        const newTx = await TransactionStorage.addTransaction(transaction);
        if (newTx) {
          setTransactions((prev) => [newTx, ...prev]);
          return newTx;
        }
        return null;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add transaction';
        setError(errorMessage);
        console.error('Error adding transaction:', err);
        return null;
      }
    },
    []
  );

  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    try {
      setError(null);
      const success = await TransactionStorage.updateTransaction(id, updates);
      if (success) {
        setTransactions((prev) =>
          prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
        );
      }
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update transaction';
      setError(errorMessage);
      console.error('Error updating transaction:', err);
      return false;
    }
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    try {
      setError(null);
      const success = await TransactionStorage.deleteTransaction(id);
      if (success) {
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      }
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete transaction';
      setError(errorMessage);
      console.error('Error deleting transaction:', err);
      return false;
    }
  }, []);

  const getStatistics = useCallback(async () => {
    try {
      return await TransactionStorage.getStatistics();
    } catch (err) {
      console.error('Error getting statistics:', err);
      return {
        totalTransactions: 0,
        totalIncome: 0,
        totalExpense: 0,
        averageTransaction: 0,
        byCategory: {},
        byType: { income: 0, expense: 0 },
      };
    }
  }, []);

  const getTransactionsByDateRange = useCallback(
    async (startDate: Date, endDate: Date) => {
      try {
        return await TransactionStorage.getTransactionsByDateRange(startDate, endDate);
      } catch (err) {
        console.error('Error getting transactions by date range:', err);
        return [];
      }
    },
    []
  );

  const getTransactionsByCategory = useCallback(async (category: Transaction['category']) => {
    try {
      return await TransactionStorage.getTransactionsByCategory(category);
    } catch (err) {
      console.error('Error getting transactions by category:', err);
      return [];
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      setError(null);
      const success = await TransactionStorage.clearAllTransactions();
      if (success) {
        setTransactions([]);
      }
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear transactions';
      setError(errorMessage);
      console.error('Error clearing transactions:', err);
      return false;
    }
  }, []);

  return {
    transactions,
    isLoading,
    error,
    loadTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getStatistics,
    getTransactionsByDateRange,
    getTransactionsByCategory,
    clearAll,
  };
}
