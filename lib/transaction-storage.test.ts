import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TransactionStorage, type Transaction } from './transaction-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe('TransactionStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should load transactions from storage', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const transactions = await TransactionStorage.loadTransactions();

    expect(transactions).toEqual(mockTransactions);
  });

  it('should return empty array when no transactions exist', async () => {
    vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);

    const transactions = await TransactionStorage.loadTransactions();

    expect(transactions).toEqual([]);
  });

  it('should save transactions to storage', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    const success = await TransactionStorage.saveTransactions(mockTransactions);

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.setItem)).toHaveBeenCalledWith(
      '@voiceledger_transactions',
      JSON.stringify(mockTransactions)
    );
  });

  it('should add a new transaction', async () => {
    vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
    vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    const newTx = {
      amount: 250,
      description: 'Inventory purchase',
      category: 'Expenses' as const,
      timestamp: Date.now(),
      type: 'expense' as const,
      status: 'confirmed' as const,
    };

    const addedTx = await TransactionStorage.addTransaction(newTx);

    expect(addedTx).toBeDefined();
    expect(addedTx?.amount).toBe(250);
    expect(addedTx?.id).toBeDefined();
    expect(vi.mocked(AsyncStorage.setItem)).toHaveBeenCalled();
  });

  it('should update a transaction', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'pending',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));
    vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    const success = await TransactionStorage.updateTransaction('tx_1', { status: 'confirmed' });

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.setItem)).toHaveBeenCalled();
  });

  it('should delete a transaction', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));
    vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    const success = await TransactionStorage.deleteTransaction('tx_1');

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.setItem)).toHaveBeenCalled();
  });

  it('should get a single transaction by ID', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const transaction = await TransactionStorage.getTransaction('tx_1');

    expect(transaction).toBeDefined();
    expect(transaction?.id).toBe('tx_1');
  });

  it('should get transactions by date range', async () => {
    const now = Date.now();
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: now,
        type: 'income',
        status: 'confirmed',
      },
      {
        id: 'tx_2',
        amount: 250,
        description: 'Inventory',
        category: 'Expenses',
        timestamp: now - 86400000,
        type: 'expense',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const startDate = new Date(now - 3600000);
    const endDate = new Date(now + 3600000);

    const filtered = await TransactionStorage.getTransactionsByDateRange(startDate, endDate);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('tx_1');
  });

  it('should get transactions by category', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
      {
        id: 'tx_2',
        amount: 250,
        description: 'Inventory',
        category: 'Expenses',
        timestamp: Date.now(),
        type: 'expense',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const sales = await TransactionStorage.getTransactionsByCategory('Sales');

    expect(sales).toHaveLength(1);
    expect(sales[0].id).toBe('tx_1');
  });

  it('should calculate statistics correctly', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
      {
        id: 'tx_2',
        amount: 250,
        description: 'Inventory',
        category: 'Expenses',
        timestamp: Date.now(),
        type: 'expense',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const stats = await TransactionStorage.getStatistics();

    expect(stats.totalTransactions).toBe(2);
    expect(stats.totalIncome).toBe(500);
    expect(stats.totalExpense).toBe(250);
    expect(stats.byType.income).toBe(1);
    expect(stats.byType.expense).toBe(1);
  });

  it('should export transactions as JSON', async () => {
    const mockTransactions: Transaction[] = [
      {
        id: 'tx_1',
        amount: 500,
        description: 'Customer payment',
        category: 'Sales',
        timestamp: Date.now(),
        type: 'income',
        status: 'confirmed',
      },
    ];

    vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockTransactions));

    const exported = await TransactionStorage.exportTransactions();

    expect(exported).toBeDefined();
    const parsed = JSON.parse(exported);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe('tx_1');
  });

  it('should clear all transactions', async () => {
    vi.mocked(AsyncStorage.removeItem).mockResolvedValue(undefined);

    const success = await TransactionStorage.clearAllTransactions();

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.removeItem)).toHaveBeenCalledWith('@voiceledger_transactions');
  });
});
