import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTransactionStorage, type Transaction } from './use-transaction-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe('useTransactionStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty transactions', async () => {
    vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(hook.transactions).toEqual([]);
    expect(hook.isLoading).toBe(false);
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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(hook.transactions).toEqual(mockTransactions);
  });

  it('should add a new transaction', async () => {
    vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
    vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    const hook = useTransactionStorage();

    const newTx = {
      amount: 250,
      description: 'Inventory purchase',
      category: 'Expenses' as const,
      timestamp: Date.now(),
      type: 'expense' as const,
      status: 'confirmed' as const,
    };

    const addedTx = await hook.addTransaction(newTx);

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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const success = await hook.updateTransaction('tx_1', { status: 'confirmed' });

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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const success = await hook.deleteTransaction('tx_1');

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.setItem)).toHaveBeenCalled();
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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const startDate = new Date(now - 3600000);
    const endDate = new Date(now + 3600000);

    const filtered = hook.getTransactionsByDateRange(startDate, endDate);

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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const sales = hook.getTransactionsByCategory('Sales');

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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const stats = hook.getStatistics();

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

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const exported = hook.exportTransactions();

    expect(exported).toBeDefined();
    const parsed = JSON.parse(exported);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe('tx_1');
  });

  it('should clear all transactions', async () => {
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
    vi.mocked(AsyncStorage.removeItem).mockResolvedValue(undefined);

    const hook = useTransactionStorage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const success = await hook.clearAllTransactions();

    expect(success).toBe(true);
    expect(vi.mocked(AsyncStorage.removeItem)).toHaveBeenCalled();
  });
});
