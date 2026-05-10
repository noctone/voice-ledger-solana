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
 * Transaction storage service for persistent AsyncStorage management
 * Can be used directly or wrapped in a React hook
 */
export class TransactionStorage {
  /**
   * Load all transactions from AsyncStorage
   */
  static async loadTransactions(): Promise<Transaction[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
      }
      return [];
    } catch (err) {
      console.error('Error loading transactions:', err);
      return [];
    }
  }

  /**
   * Save transactions to AsyncStorage
   */
  static async saveTransactions(transactions: Transaction[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      return true;
    } catch (err) {
      console.error('Error saving transactions:', err);
      return false;
    }
  }

  /**
   * Add a new transaction
   */
  static async addTransaction(
    transaction: Omit<Transaction, 'id'>
  ): Promise<Transaction | null> {
    try {
      const id = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newTransaction: Transaction = {
        ...transaction,
        id,
      };

      const transactions = await this.loadTransactions();
      const updated = [newTransaction, ...transactions];
      const success = await this.saveTransactions(updated);

      return success ? newTransaction : null;
    } catch (err) {
      console.error('Error adding transaction:', err);
      return null;
    }
  }

  /**
   * Update an existing transaction
   */
  static async updateTransaction(
    id: string,
    updates: Partial<Transaction>
  ): Promise<boolean> {
    try {
      const transactions = await this.loadTransactions();
      const updated = transactions.map((tx) =>
        tx.id === id ? { ...tx, ...updates } : tx
      );
      return await this.saveTransactions(updated);
    } catch (err) {
      console.error('Error updating transaction:', err);
      return false;
    }
  }

  /**
   * Delete a transaction
   */
  static async deleteTransaction(id: string): Promise<boolean> {
    try {
      const transactions = await this.loadTransactions();
      const updated = transactions.filter((tx) => tx.id !== id);
      return await this.saveTransactions(updated);
    } catch (err) {
      console.error('Error deleting transaction:', err);
      return false;
    }
  }

  /**
   * Get a single transaction by ID
   */
  static async getTransaction(id: string): Promise<Transaction | null> {
    try {
      const transactions = await this.loadTransactions();
      return transactions.find((tx) => tx.id === id) || null;
    } catch (err) {
      console.error('Error getting transaction:', err);
      return null;
    }
  }

  /**
   * Get transactions for a specific date range
   */
  static async getTransactionsByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<Transaction[]> {
    try {
      const transactions = await this.loadTransactions();
      const start = startDate.getTime();
      const end = endDate.getTime();
      return transactions.filter((tx) => tx.timestamp >= start && tx.timestamp <= end);
    } catch (err) {
      console.error('Error getting transactions by date range:', err);
      return [];
    }
  }

  /**
   * Get transactions by category
   */
  static async getTransactionsByCategory(
    category: Transaction['category']
  ): Promise<Transaction[]> {
    try {
      const transactions = await this.loadTransactions();
      return transactions.filter((tx) => tx.category === category);
    } catch (err) {
      console.error('Error getting transactions by category:', err);
      return [];
    }
  }

  /**
   * Get transaction statistics
   */
  static async getStatistics() {
    try {
      const transactions = await this.loadTransactions();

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
  }

  /**
   * Clear all transactions (use with caution)
   */
  static async clearAllTransactions(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (err) {
      console.error('Error clearing transactions:', err);
      return false;
    }
  }

  /**
   * Export transactions as JSON
   */
  static async exportTransactions(): Promise<string> {
    try {
      const transactions = await this.loadTransactions();
      return JSON.stringify(transactions, null, 2);
    } catch (err) {
      console.error('Error exporting transactions:', err);
      return '[]';
    }
  }

  /**
   * Import transactions from JSON
   */
  static async importTransactions(jsonData: string): Promise<boolean> {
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

      return await this.saveTransactions(validated);
    } catch (err) {
      console.error('Error importing transactions:', err);
      return false;
    }
  }
}
