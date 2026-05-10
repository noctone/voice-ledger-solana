import React, { useState, useEffect } from 'react';
import { TransactionStorage, type Transaction } from '@/lib/transaction-storage';
import { parseTranscript } from '@/lib/transaction-parser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import './dashboard.css';

type Tab = 'home' | 'transactions' | 'statements' | 'settings';
type TransactionCategory = 'Sales' | 'Expenses' | 'Payments' | 'Returns' | 'Other';

const TRANSACTION_CATEGORIES: TransactionCategory[] = ['Sales', 'Expenses', 'Payments', 'Returns', 'Other'];

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TransactionCategory>('Other');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Load transactions on mount
  useEffect(() => {
    loadTransactions();
    loadSettings();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await TransactionStorage.loadTransactions();
      setTransactions(data);
    } catch (err) {
      console.error('Error loading transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const key = await AsyncStorage.getItem('elevenlabs_api_key');
      if (key) setApiKey(key);
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  };

  const saveSettings = async (key: string) => {
    try {
      await AsyncStorage.setItem('elevenlabs_api_key', key);
      setApiKey(key);
    } catch (err) {
      console.error('Error saving settings:', err);
    }
  };

  const handleAddTransaction = async () => {
    const amount = parseInt(manualAmount);
    if (!amount || amount <= 0 || !manualDescription.trim()) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const newTx = await TransactionStorage.addTransaction({
        amount,
        description: manualDescription,
        category: selectedCategory,
        type: 'income',
        timestamp: Date.now(),
        status: 'confirmed',
      });

      if (newTx) {
        setTransactions((prev) => [newTx, ...prev]);
        setManualAmount('');
        setManualDescription('');
        setSelectedCategory('Other');
        alert('Transaction saved!');
      }
    } catch (err) {
      alert('Failed to save transaction');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm('Delete this transaction?')) return;

    try {
      await TransactionStorage.deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      alert('Failed to delete transaction');
    }
  };

  const handleVoiceInput = () => {
    if (!apiKey) {
      alert('Please add ElevenLabs API key in Settings');
      return;
    }

    setIsRecording(!isRecording);
    if (isRecording) {
      // Mock transcription for demo
      const mockTranscripts = [
        'I sold vegetables for five hundred shillings',
        'Bought supplies for two hundred fifty ksh',
        'Customer paid three hundred shillings',
      ];
      const mock = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
      const parsed = parseTranscript(mock);
      setTranscript(mock);
      setManualAmount(parsed.amount?.toString() || '');
      setManualDescription(parsed.description);
      setSelectedCategory(parsed.category as TransactionCategory);
    }
  };

  const getTotalAmount = () => transactions.reduce((sum, t) => sum + t.amount, 0);

  const getRecentTransactions = () => transactions.slice(0, 5);

  const getFilteredTransactions = () => {
    let filtered = transactions;

    if (dateRange.start) {
      const startTime = new Date(dateRange.start).getTime();
      filtered = filtered.filter((t) => t.timestamp >= startTime);
    }

    if (dateRange.end) {
      const endTime = new Date(dateRange.end).getTime() + 86400000; // End of day
      filtered = filtered.filter((t) => t.timestamp <= endTime);
    }

    return filtered;
  };

  const convertToSOL = (kshAmount: number) => {
    // Mock conversion rate: 1 KES = 0.000028 SOL (approximate)
    return (kshAmount * 0.000028).toFixed(6);
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="header">
        <h1>🎤 VoiceLedger Solana</h1>
        <p>Voice-powered transaction recorder for small businesses</p>
      </div>

      {/* Tab Navigation */}
      <div className="tabs">
        {(['home', 'transactions', 'statements', 'settings'] as Tab[]).map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="content">
        {/* Home Tab */}
        {activeTab === 'home' && (
          <div className="tab-content">
            <h2>Dashboard</h2>

            {/* Summary Cards */}
            <div className="cards-grid">
              <div className="card">
                <div className="card-label">Total Transactions</div>
                <div className="card-value">{transactions.length}</div>
              </div>
              <div className="card">
                <div className="card-label">Total Amount (KES)</div>
                <div className="card-value">KES {getTotalAmount().toLocaleString()}</div>
              </div>
              <div className="card">
                <div className="card-label">Equivalent (SOL)</div>
                <div className="card-value">{convertToSOL(getTotalAmount())} SOL</div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="section">
              <h3>Recent Transactions</h3>
              {getRecentTransactions().length === 0 ? (
                <p className="empty-state">No transactions yet. Start recording!</p>
              ) : (
                <div className="transaction-list">
                  {getRecentTransactions().map((tx) => (
                    <div key={tx.id} className="transaction-item">
                      <div className="transaction-info">
                        <div className="transaction-description">{tx.description}</div>
                        <div className="transaction-meta">
                          {tx.category} • {new Date(tx.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="transaction-amount">KES {tx.amount.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="tab-content">
            <h2>Record Transaction</h2>

            {/* Voice Recording */}
            <div className="section">
              <h3>Voice Recording</h3>
              <button
                className={`voice-button ${isRecording ? 'recording' : ''}`}
                onClick={handleVoiceInput}
              >
                {isRecording ? '⏹️ Stop Recording' : '🎤 Start Recording'}
              </button>
              {transcript && (
                <div className="transcript-box">
                  <p>
                    <strong>Transcript:</strong> {transcript}
                  </p>
                </div>
              )}
            </div>

            {/* Manual Entry */}
            <div className="section">
              <h3>Manual Entry</h3>
              <div className="form-group">
                <label>Amount (KES)</label>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={manualAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="What is this transaction for?"
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <div className="category-buttons">
                  {TRANSACTION_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      className={`category-btn ${selectedCategory === cat ? 'selected' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button className="btn-primary" onClick={handleAddTransaction}>
                Save Transaction
              </button>
            </div>
          </div>
        )}

        {/* Statements Tab */}
        {activeTab === 'statements' && (
          <div className="tab-content">
            <h2>Generate Statement</h2>

            <div className="section">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
                />
              </div>

              {/* Statement Preview */}
              {getFilteredTransactions().length > 0 && (
                <div className="statement-preview">
                  <h3>Statement Preview</h3>
                  <div className="statement-summary">
                    <p>
                      <strong>Period:</strong> {dateRange.start || 'All time'} to{' '}
                      {dateRange.end || 'Today'}
                    </p>
                    <p>
                      <strong>Total Transactions:</strong> {getFilteredTransactions().length}
                    </p>
                    <p>
                      <strong>Total Amount (KES):</strong> KES{' '}
                      {getFilteredTransactions()
                        .reduce((sum, t) => sum + t.amount, 0)
                        .toLocaleString()}
                    </p>
                    <p>
                      <strong>Equivalent (SOL):</strong>{' '}
                      {convertToSOL(
                        getFilteredTransactions().reduce((sum, t) => sum + t.amount, 0)
                      )}{' '}
                      SOL
                    </p>
                  </div>

                  <h4>Transactions</h4>
                  <div className="transaction-list">
                    {getFilteredTransactions().map((tx) => (
                      <div key={tx.id} className="transaction-item">
                        <div className="transaction-info">
                          <div className="transaction-description">{tx.description}</div>
                          <div className="transaction-meta">{tx.category}</div>
                        </div>
                        <div className="transaction-amount">KES {tx.amount.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="tab-content">
            <h2>Settings</h2>

            <div className="section">
              <h3>ElevenLabs API Key</h3>
              <div className="form-group">
                <label>API Key</label>
                <input
                  type="password"
                  placeholder="Enter your ElevenLabs API key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              <button className="btn-primary" onClick={() => saveSettings(apiKey)}>
                Save API Key
              </button>
              {apiKey && <p className="success-message">✓ API Key saved</p>}
            </div>

            <div className="section">
              <h3>About</h3>
              <p>
                <strong>VoiceLedger Solana</strong> v1.0.0
              </p>
              <p>Voice-powered transaction recorder for small businesses on Solana devnet</p>
              <p>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                  GitHub Repository
                </a>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* All Transactions List */}
      {activeTab === 'transactions' && transactions.length > 0 && (
        <div className="all-transactions">
          <h3>All Transactions ({transactions.length})</h3>
          <div className="transaction-list">
            {transactions.map((tx) => (
              <div key={tx.id} className="transaction-item-with-delete">
                <div className="transaction-info">
                  <div className="transaction-description">{tx.description}</div>
                  <div className="transaction-meta">
                    {tx.category} • {new Date(tx.timestamp).toLocaleDateString()}
                  </div>
                </div>
                <div className="transaction-amount">KES {tx.amount.toLocaleString()}</div>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteTransaction(tx.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
