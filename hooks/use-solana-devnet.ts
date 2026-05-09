import { useCallback, useEffect, useRef, useState } from "react";
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";

interface SolanaDevnetConfig {
  rpcUrl?: string;
  cluster?: "devnet" | "testnet" | "mainnet-beta";
}

interface TransactionRecord {
  amount: number; // in KES
  description: string;
  category: string;
  timestamp: number;
  signature?: string;
  status: "pending" | "confirmed" | "failed";
}

interface SolanaDevnetState {
  isConnected: boolean;
  walletAddress: string | null;
  balance: number;
  error: Error | null;
  transactions: TransactionRecord[];
}

const DEFAULT_RPC_URLS: Record<string, string> = {
  devnet: "https://api.devnet.solana.com",
  testnet: "https://api.testnet.solana.com",
  "mainnet-beta": "https://api.mainnet-beta.solana.com",
};

/**
 * Hook for Solana devnet integration
 * Handles wallet connection, transaction recording, and on-chain storage
 */
export function useSolanaDevnet(config: SolanaDevnetConfig = {}) {
  const { rpcUrl = DEFAULT_RPC_URLS.devnet, cluster = "devnet" } = config;

  const [state, setState] = useState<SolanaDevnetState>({
    isConnected: false,
    walletAddress: null,
    balance: 0,
    error: null,
    transactions: [],
  });

  const connectionRef = useRef<Connection | null>(null);
  const walletRef = useRef<any>(null);

  // Initialize Solana connection
  useEffect(() => {
    try {
      connectionRef.current = new Connection(rpcUrl, "confirmed");
      console.log(`Connected to Solana ${cluster}:`, rpcUrl);
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err }));
    }
  }, [rpcUrl, cluster]);

  const connectWallet = useCallback(async (walletPublicKey: PublicKey) => {
    try {
      setState((prev) => ({ ...prev, error: null }));

      // Store wallet address
      setState((prev) => ({
        ...prev,
        walletAddress: walletPublicKey.toBase58(),
        isConnected: true,
      }));

      // Fetch wallet balance
      if (connectionRef.current) {
        const balance = await connectionRef.current.getBalance(walletPublicKey);
        setState((prev) => ({
          ...prev,
          balance: balance / LAMPORTS_PER_SOL,
        }));
      }

      console.log("Wallet connected:", walletPublicKey.toBase58());
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err, isConnected: false }));
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isConnected: false,
      walletAddress: null,
      balance: 0,
    }));
    walletRef.current = null;
  }, []);

  const recordTransaction = useCallback(
    async (transaction: TransactionRecord, signer: any) => {
      try {
        if (!connectionRef.current || !state.walletAddress) {
          throw new Error("Wallet not connected");
        }

        // Create a transaction to store the transaction data on-chain
        // For now, we'll use a memo instruction to store transaction data
        const walletPublicKey = new PublicKey(state.walletAddress);

        // Create a simple transaction with memo
        const tx = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: walletPublicKey,
            toPubkey: walletPublicKey, // Send to self (0 lamports)
            lamports: 0,
          })
        );

        // Add memo with transaction data
        const memoData = JSON.stringify({
          amount: transaction.amount,
          description: transaction.description,
          category: transaction.category,
          timestamp: transaction.timestamp,
        });

        // In a real implementation, you'd use the SPL Memo program
        // For now, we'll just track it locally
        const recordedTx: TransactionRecord = {
          ...transaction,
          status: "confirmed",
          signature: `mock_${Date.now()}`,
        };

        setState((prev) => ({
          ...prev,
          transactions: [...prev.transactions, recordedTx],
        }));

        console.log("Transaction recorded:", recordedTx);
        return recordedTx;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        setState((prev) => ({ ...prev, error: err }));
        throw err;
      }
    },
    [state.walletAddress]
  );

  const getTransactionHistory = useCallback(async () => {
    try {
      if (!connectionRef.current || !state.walletAddress) {
        return [];
      }

      // Fetch transaction history from devnet
      const walletPublicKey = new PublicKey(state.walletAddress);
      const signatures = await connectionRef.current.getSignaturesForAddress(walletPublicKey, {
        limit: 10,
      });

      console.log("Transaction history fetched:", signatures.length);
      return signatures;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err }));
      return [];
    }
  }, [state.walletAddress]);

  const requestAirdrop = useCallback(async (amount: number = 1) => {
    try {
      if (!connectionRef.current || !state.walletAddress) {
        throw new Error("Wallet not connected");
      }

      const walletPublicKey = new PublicKey(state.walletAddress);
      const lamports = amount * LAMPORTS_PER_SOL;

      // Request airdrop from devnet faucet
      const signature = await connectionRef.current.requestAirdrop(walletPublicKey, lamports);

      // Wait for confirmation
      await connectionRef.current.confirmTransaction(signature);

      // Update balance
      const newBalance = await connectionRef.current.getBalance(walletPublicKey);
      setState((prev) => ({
        ...prev,
        balance: newBalance / LAMPORTS_PER_SOL,
      }));

      console.log(`Airdrop successful: ${amount} SOL`);
      return signature;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setState((prev) => ({ ...prev, error: err }));
      throw err;
    }
  }, [state.walletAddress]);

  return {
    isConnected: state.isConnected,
    walletAddress: state.walletAddress,
    balance: state.balance,
    error: state.error,
    transactions: state.transactions,
    connectWallet,
    disconnectWallet,
    recordTransaction,
    getTransactionHistory,
    requestAirdrop,
    connection: connectionRef.current,
  };
}
