import { ScrollView, Text, View, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
// @ts-ignore - Dynamic route typing
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useTransactions } from '@/hooks/use-transactions';
import { MaterialIcons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';

const KES_TO_SOL_RATE = 0.000028; // Approximate rate (update with real API)

type TransactionItem = any;

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { transactions, isLoading } = useTransactions();

  // Calculate statistics
  const todayTransactions = transactions.filter(
    (t) => new Date(t.timestamp).toDateString() === new Date().toDateString()
  );
  const todayAmount = todayTransactions.reduce((sum, t) => sum + t.amount, 0);
  const todayEquivalentCrypto = todayAmount * KES_TO_SOL_RATE;

  const confirmedCount = transactions.filter((t) => t.status === 'confirmed').length;
  const pendingCount = transactions.filter((t) => t.status === 'pending').length;

  const recentTransactions = transactions.slice(0, 5);

  const renderRecentTransaction = ({ item }: { item: TransactionItem }) => (
    <Pressable
      className="bg-surface rounded-lg p-3 mb-2 border border-border flex-row justify-between items-center"
      onPress={() => router.push(`/transaction/${item.id}` as any)}
      style={({ pressed }) => [pressed && { opacity: 0.7 }]}
    >
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground">
          KES {item.amount.toLocaleString()}
        </Text>
        <Text className="text-xs text-muted mt-1">{item.description}</Text>
      </View>
      <View className="items-center ml-3">
        <Text className="text-xs text-muted">
          {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
        </Text>
        <MaterialIcons
          name={item.status === 'confirmed' ? 'check-circle' : 'schedule'}
          size={16}
          color={item.status === 'confirmed' ? colors.success : colors.warning}
          style={{ marginTop: 4 }}
        />
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground">VoiceLedger</Text>
          <Text className="text-sm text-muted mt-1">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Summary Cards */}
        <View className="gap-3 mb-6">
          {/* Transactions Today Card */}
          <View className="bg-primary rounded-xl p-4 border border-primary">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-sm text-background opacity-80">Transactions Today</Text>
                <Text className="text-3xl font-bold text-background mt-2">
                  {todayTransactions.length}
                </Text>
              </View>
              <MaterialIcons name="trending-up" size={32} color="#ffffff" />
            </View>
          </View>

          {/* Amount Card */}
          <View className="bg-surface rounded-xl p-4 border border-border">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-sm text-muted">Total Amount (Today)</Text>
              <MaterialIcons name="attach-money" size={20} color={colors.primary} />
            </View>
            <Text className="text-2xl font-bold text-foreground">
              KES {todayAmount.toLocaleString()}
            </Text>
            <Text className="text-xs text-muted mt-2">
              ≈ {todayEquivalentCrypto.toFixed(4)} SOL
            </Text>
          </View>
        </View>

        {/* Quick Action Button */}
        <Pressable
          className="bg-primary rounded-xl py-4 px-6 flex-row items-center justify-center mb-6 shadow-lg"
          onPress={() => router.push('/record-transaction')}
          style={({ pressed }) => [
            pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
          ]}
        >
          <MaterialIcons name="mic" size={24} color="#000000" />
          <Text className="text-lg font-bold text-background ml-3">Record Transaction</Text>
        </Pressable>

        {/* Recent Transactions Section */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-foreground">Recent Transactions</Text>
            <Pressable onPress={() => router.push('/(tabs)/transactions')}>
              <Text className="text-sm font-semibold text-primary">View All</Text>
            </Pressable>
          </View>

          {isLoading ? (
            <View className="bg-surface rounded-lg p-6 items-center border border-border">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : recentTransactions.length > 0 ? (
            <FlatList
              data={recentTransactions}
              renderItem={renderRecentTransaction}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              nestedScrollEnabled={false}
            />
          ) : (
            <View className="bg-surface rounded-lg p-6 items-center border border-border">
              <MaterialIcons name="inbox" size={32} color={colors.muted} />
              <Text className="text-sm text-muted mt-2">No transactions yet</Text>
              <Pressable
                className="mt-4 bg-primary rounded-lg px-4 py-2"
                onPress={() => router.push('/record-transaction')}
              >
                <Text className="text-sm font-semibold text-background">Record First Transaction</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Quick Stats */}
        <View className="bg-surface rounded-xl p-4 border border-border mb-6">
          <Text className="text-sm font-semibold text-foreground mb-4">Quick Stats</Text>

          <View className="gap-3">
            <View className="flex-row items-center justify-between pb-3 border-b border-border">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="check-circle" size={20} color={colors.success} />
                <Text className="text-sm text-muted">Confirmed</Text>
              </View>
              <Text className="text-sm font-semibold text-foreground">{confirmedCount} transactions</Text>
            </View>

            <View className="flex-row items-center justify-between pb-3 border-b border-border">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="schedule" size={20} color={colors.warning} />
                <Text className="text-sm text-muted">Pending</Text>
              </View>
              <Text className="text-sm font-semibold text-foreground">{pendingCount} transactions</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="verified" size={20} color={colors.primary} />
                <Text className="text-sm text-muted">Total Transactions</Text>
              </View>
              <Text className="text-sm font-semibold text-foreground">{transactions.length} transactions</Text>
            </View>
          </View>
        </View>

        {/* Helpful Tips */}
        <View className="bg-primary bg-opacity-10 rounded-xl p-4 border border-primary border-opacity-30">
          <View className="flex-row items-start gap-3">
            <MaterialIcons name="info" size={20} color={colors.primary} />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground">Tip</Text>
              <Text className="text-xs text-muted mt-1">
                Use voice recording for faster transaction entry. Your data is securely stored on
                the Solana blockchain.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
