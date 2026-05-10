import { View, Text, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useTransactions } from '@/hooks/use-transactions';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { TransactionStorage, type Transaction } from '@/lib/transaction-storage';

const KES_TO_SOL_RATE = 0.000028;

export default function TransactionDetailScreen() {
  const router = useRouter();
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { deleteTransaction } = useTransactions();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadTransaction();
  }, [id]);

  const loadTransaction = async () => {
    try {
      setIsLoading(true);
      if (id) {
        const tx = await TransactionStorage.getTransaction(id);
        setTransaction(tx);
      }
    } catch (err) {
      console.error('Error loading transaction:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction? This action cannot be undone.',
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              setIsDeleting(true);
              if (transaction?.id) {
                await deleteTransaction(transaction.id);
                router.back();
              }
            } catch (err) {
              Alert.alert('Error', 'Failed to delete transaction');
              console.error('Error deleting transaction:', err);
            } finally {
              setIsDeleting(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleEdit = () => {
    // Navigate to edit screen (to be implemented)
    Alert.alert('Coming Soon', 'Transaction editing will be available soon');
  };

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!transaction) {
    return (
      <ScreenContainer className="p-4">
        <View className="flex-1 items-center justify-center gap-4">
          <MaterialIcons name="error-outline" size={48} color={colors.error} />
          <Text className="text-lg font-semibold text-foreground">Transaction Not Found</Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4 bg-primary rounded-lg px-6 py-3"
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const solAmount = transaction.amount * KES_TO_SOL_RATE;
  const transactionDate = new Date(transaction.timestamp);
  const formattedDate = transactionDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = transactionDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return colors.success;
      case 'pending':
        return colors.warning;
      default:
        return colors.error;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending';
      default:
        return 'Failed';
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <Pressable onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground">Transaction Details</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Amount Card */}
        <View
          className="rounded-2xl p-6 mb-6 items-center gap-3"
          style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
        >
          <Text className="text-sm text-muted">Amount</Text>
          <Text className="text-5xl font-bold text-foreground">
            KES {transaction.amount.toLocaleString()}
          </Text>
          <Text className="text-sm text-muted">≈ {solAmount.toFixed(6)} SOL</Text>
        </View>

        {/* Transaction Details */}
        <View
          className="rounded-2xl p-6 mb-6 gap-6"
          style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
        >
          {/* Description */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Description</Text>
            <Text className="text-lg font-semibold text-foreground">{transaction.description}</Text>
          </View>

          {/* Category */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Category</Text>
            <View className="flex-row items-center gap-2">
              <View
                className="px-3 py-1 rounded-full"
                style={{ backgroundColor: colors.primary + '20' }}
              >
                <Text className="text-sm font-semibold" style={{ color: colors.primary }}>
                  {transaction.category}
                </Text>
              </View>
            </View>
          </View>

          {/* Type */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Type</Text>
            <Text className="text-sm font-semibold text-foreground capitalize">
              {transaction.type === 'income' ? '📥 Income' : '📤 Expense'}
            </Text>
          </View>

          {/* Status */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Status</Text>
            <View className="flex-row items-center gap-2">
              <View
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getStatusColor(transaction.status) }}
              />
              <Text className="text-sm font-semibold text-foreground">
                {getStatusLabel(transaction.status)}
              </Text>
            </View>
          </View>

          {/* Date & Time */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Date & Time</Text>
            <Text className="text-sm font-semibold text-foreground">{formattedDate}</Text>
            <Text className="text-xs text-muted">{formattedTime}</Text>
          </View>

          {/* Transaction ID */}
          <View className="gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">Transaction ID</Text>
            <Text className="text-xs font-mono text-foreground break-all">{transaction.id}</Text>
          </View>

          {/* Blockchain Hash (if available) */}
          {transaction.txHash && (
            <View className="gap-2">
              <Text className="text-xs font-semibold text-muted uppercase">Blockchain Hash</Text>
              <Text className="text-xs font-mono text-foreground break-all">{transaction.txHash}</Text>
            </View>
          )}

          {/* Notes (if available) */}
          {transaction.notes && (
            <View className="gap-2">
              <Text className="text-xs font-semibold text-muted uppercase">Notes</Text>
              <Text className="text-sm text-foreground">{transaction.notes}</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View className="gap-3 mb-6">
          <Pressable
            onPress={handleEdit}
            className="flex-row items-center justify-center gap-2 rounded-lg py-3 px-4"
            style={{ backgroundColor: colors.primary }}
          >
            <MaterialIcons name="edit" size={20} color="#000000" />
            <Text className="text-base font-semibold text-background">Edit Transaction</Text>
          </Pressable>

          <Pressable
            onPress={handleDelete}
            disabled={isDeleting}
            className="flex-row items-center justify-center gap-2 rounded-lg py-3 px-4"
            style={{ backgroundColor: colors.error, opacity: isDeleting ? 0.6 : 1 }}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <MaterialIcons name="delete" size={20} color="#ffffff" />
                <Text className="text-base font-semibold text-white">Delete Transaction</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Back Button */}
        <Pressable
          onPress={() => router.back()}
          className="rounded-lg py-3 px-4 items-center"
          style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }}
        >
          <Text className="text-base font-semibold text-foreground">Back to Transactions</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
