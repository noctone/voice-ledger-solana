import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: 'Sales' | 'Expenses' | 'Payments' | 'Returns' | 'Other';
  timestamp: number; // Unix timestamp in milliseconds
  type: 'income' | 'expense';
  status: 'pending' | 'confirmed';
  txHash?: string; // Solana transaction hash
  notes?: string;
}

const STORAGE_KEY = '@voiceledger_transactions';

/**
 * Hook for managing persistent transaction storage with AsyncStorage
 * Handles CRUD operations and provides real-time updates
 */
export function useTransactionStorage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load transactions from storage on mount
  useEffect(() => {
    loadTransactions();
  }, []);

  /**
   * Load all transactions from AsyncStorage
   */
  const loadTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        setTransactions(Array.isArray(parsed) ? parsed : []);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load transactions';
      setError(errorMessage);
      console.error('Error loading transactions:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Save transactions to AsyncStorage
   */
  const saveTransactions = useCallback(async (txns: Transaction[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(txns));
      setTransactions(txns);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save transactions';
      setError(errorMessage);
      console.error('Error saving transactions:', err);
      return false;
    }
  }, []);

  /**
   * Add a new transaction
   */
  const addTransaction = useCallback(
    async (transaction: Omit<Transaction, 'id'>) => {
      try {
        const id = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newTransaction: Transaction = {
          ...transaction,
          id,
        };

        const updated = [newTransaction, ...transactions];
        const success = await saveTransactions(updated);
        
        if (success) {
          return newTransaction;
        }
        return null;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add transaction';
        setError(errorMessage);
        console.error('Error adding transaction:', err);
        return null;
      }
    },
    [transactions, saveTransactions]
  );

  /**
   * Update an existing transaction
   */
  const updateTransaction = useCallback(
    async (id: string, updates: Partial<Transaction>) => {
      try {
        const updated = transactions.map((tx) =>
          tx.id === id ? { ...tx, ...updates } : tx
        );
        const success = await saveTransactions(updated);
        return success;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update transaction';
        setError(errorMessage);
        console.error('Error updating transaction:', err);
        return false;
      }
    },
    [transactions, saveTransactions]
  );

  /**
   * Delete a transaction
   */
  const deleteTransaction = useCallback(
    async (id: string) => {
      try {
        const updated = transactions.filter((tx) => tx.id !== id);
        const success = await saveTransactions(updated);
        return success;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete transaction';
        setError(errorMessage);
        console.error('Error deleting transaction:', err);
        return false;
      }
    },
    [transactions, saveTransactions]
  );

  /**
   * Get transactions for a specific date range
   */
  const getTransactionsByDateRange = useCallback(
    (startDate: Date, endDate: Date) => {
      const start = startDate.getTime();
      const end = endDate.getTime();
      return transactions.filter((tx) => tx.timestamp >= start && tx.timestamp <= end);
    },
    [transactions]
  );

  /**
   * Get transactions by category
   */
  const getTransactionsByCategory = useCallback(
    (category: Transaction['category']) => {
      return transactions.filter((tx) => tx.category === category);
    },
    [transactions]
  );

  /**
   * Get transaction statistics
   */
  const getStatistics = useCallback(() => {
    const stats = {
      totalTransactions: transactions.length,
      totalIncome: 0,
      totalExpense: 0,
      averageTransaction: 0,
      byCategory: {} as Record<Transaction['category'], number>,
      byType: { income: 0, expense: 0 },
    };

    transactions.forEach((tx) => {
      const amount = tx.amount;
      
      if (tx.type === 'income') {
        stats.totalIncome += amount;
        stats.byType.income += 1;
      } else {
        stats.totalExpense += amount;
        stats.byType.expense += 1;
      }

      stats.byCategory[tx.category] = (stats.byCategory[tx.category] || 0) + amount;
    });

    stats.averageTransaction =
      transactions.length > 0 ? (stats.totalIncome + stats.totalExpense) / transactions.length : 0;

    return stats;
  }, [transactions]);

  /**
   * Clear all transactions (use with caution)
   */
  const clearAllTransactions = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setTransactions([]);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear transactions';
      setError(errorMessage);
      console.error('Error clearing transactions:', err);
      return false;
    }
  }, []);

  /**
   * Export transactions as JSON
   */
  const exportTransactions = useCallback(() => {
    return JSON.stringify(transactions, null, 2);
  }, [transactions]);

  /**
   * Import transactions from JSON
   */
  const importTransactions = useCallback(
    async (jsonData: string) => {
      try {
        const imported = JSON.parse(jsonData);
        if (!Array.isArray(imported)) {
          throw new Error('Invalid format: expected array of transactions');
        }

        // Validate transaction structure
        const validated = imported.map((tx) => {
          if (!tx.id || typeof tx.amount !== 'number' || !tx.description) {
            throw new Error('Invalid transaction format');
          }
          return tx as Transaction;
        });

        const success = await saveTransactions(validated);
        return success;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to import transactions';
        setError(errorMessage);
        console.error('Error importing transactions:', err);
        return false;
      }
    },
    [saveTransactions]
  );

  return {
    // State
    transactions,
    isLoading,
    error,

    // Methods
    loadTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionsByDateRange,
    getTransactionsByCategory,
    getStatistics,
    clearAllTransactions,
    exportTransactions,
    importTransactions,
  };
}
