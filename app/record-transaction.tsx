import { ScrollView, Text, View, Pressable, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { ElevenLabsRecorder } from "@/components/elevenlabs-recorder";
import { useTransactions } from "@/hooks/use-transactions";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { parseTranscript as parseTranscriptUtil } from "@/lib/transaction-parser";

type TransactionCategory = 'Sales' | 'Expenses' | 'Payments' | 'Returns' | 'Other';
type TransactionType = 'income' | 'expense';

interface ParsedTransaction {
  amount: number | null;
  description: string;
  category: TransactionCategory;
}

const TRANSACTION_CATEGORIES: TransactionCategory[] = ["Sales", "Expenses", "Payments", "Returns", "Other"];

export default function RecordTransactionScreen() {
  const colors = useColors();
  const [mode, setMode] = useState<"voice" | "manual">("voice");
  const [parsedData, setParsedData] = useState<ParsedTransaction>({
    amount: null,
    description: "",
    category: "Other",
  });
  const [transactionType, setTransactionType] = useState<TransactionType>('income');
  const [manualAmount, setManualAmount] = useState("");
  const [manualDescription, setManualDescription] = useState("");

  const { addTransaction } = useTransactions();
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  // Get API key from environment or settings
  const [apiKey] = useState(process.env.ELEVENLABS_API_KEY || '');

  // Handle transcript from ElevenLabs
  const handleTranscript = (text: string) => {
    setTranscript(text);
    const parsed = parseTranscriptUtil(text);
    // Ensure category is valid
    const validCategory = TRANSACTION_CATEGORIES.includes(parsed.category as any) 
      ? (parsed.category as TransactionCategory) 
      : 'Other';
    setParsedData(prev => ({ 
      ...prev, 
      amount: parsed.amount,
      description: parsed.description,
      category: validCategory,
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleSaveTransaction = async () => {
    try {
      const finalAmount = mode === "voice" ? parsedData.amount : parseInt(manualAmount);
      const finalDescription = mode === "voice" ? parsedData.description : manualDescription;
      const finalCategory = parsedData.category;

      if (!finalAmount || finalAmount <= 0) {
        alert("Please enter a valid amount");
        return;
      }

      if (!finalDescription.trim()) {
        alert("Please enter a description");
        return;
      }

      // Save transaction to AsyncStorage
      await addTransaction({
        amount: finalAmount,
        description: finalDescription,
        category: finalCategory,
        type: transactionType,
        timestamp: Date.now(),
        status: 'confirmed',
      });

      alert("Transaction saved successfully!");
      resetForm();
    } catch (err) {
      alert("Failed to save transaction");
    }
  };

  const resetForm = () => {
    setParsedData({ amount: null, description: "", category: "Other" });
    setManualAmount("");
    setManualDescription("");
    setTranscript('');
    setError(null);
    setTransactionType('income');
  };

  const handleRecordingStateChange = (recording: boolean) => {
    setIsRecording(recording);
    if (recording) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground mb-2">Record Transaction</Text>
          <Text className="text-sm text-muted">Speak or manually enter your transaction details</Text>
        </View>

        {/* Mode Selector */}
        <View className="flex-row gap-2 mb-6">
          <Pressable
            className={`flex-1 py-3 px-4 rounded-lg border-2 items-center ${
              mode === "voice" ? "bg-primary border-primary" : "bg-surface border-border"
            }`}
            onPress={() => setMode("voice")}
          >
            <View className="flex-row items-center gap-2">
              <MaterialIcons
                name="mic"
                size={20}
                color={mode === "voice" ? "#000000" : colors.foreground}
              />
              <Text
                className={`font-semibold ${
                  mode === "voice" ? "text-background" : "text-foreground"
                }`}
              >
                Voice
              </Text>
            </View>
          </Pressable>

          <Pressable
            className={`flex-1 py-3 px-4 rounded-lg border-2 items-center ${
              mode === "manual" ? "bg-primary border-primary" : "bg-surface border-border"
            }`}
            onPress={() => setMode("manual")}
          >
            <View className="flex-row items-center gap-2">
              <MaterialIcons
                name="edit"
                size={20}
                color={mode === "manual" ? "#000000" : colors.foreground}
              />
              <Text
                className={`font-semibold ${
                  mode === "manual" ? "text-background" : "text-foreground"
                }`}
              >
                Manual
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Voice Recording Section */}
        {mode === "voice" && (
          <View className="bg-surface rounded-lg p-6 mb-6 border border-border">
            {!apiKey ? (
              <View className="items-center gap-3">
                <MaterialIcons name="warning" size={32} color={colors.warning} />
                <Text className="text-sm font-semibold text-foreground">ElevenLabs API Key Required</Text>
                <Text className="text-xs text-muted text-center">
                  Add your ElevenLabs API key in Settings to enable voice recording
                </Text>
              </View>
            ) : (
              <ElevenLabsRecorder
                apiKey={apiKey}
                onTranscript={handleTranscript}
                onError={setError}
                onRecordingStateChange={handleRecordingStateChange}
              />
            )}
          </View>
        )}

        {/* Manual Entry Section */}
        {mode === "manual" && (
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border gap-4">
            <View>
              <Text className="text-sm text-muted mb-2">Amount (KES)</Text>
              <View className="flex-row items-center bg-background rounded-lg border border-border px-3 py-2">
                <MaterialIcons name="attach-money" size={20} color={colors.primary} />
                <TextInput
                  placeholder="Enter amount"
                  placeholderTextColor={colors.muted}
                  className="flex-1 ml-2 text-foreground"
                  value={manualAmount}
                  onChangeText={setManualAmount}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View>
              <Text className="text-sm text-muted mb-2">Description</Text>
              <TextInput
                placeholder="What is this transaction for?"
                placeholderTextColor={colors.muted}
                className="bg-background rounded-lg border border-border px-3 py-2 text-foreground"
                value={manualDescription}
                onChangeText={setManualDescription}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        )}

        {/* Parsed Data / Preview */}
        {(parsedData.amount !== null || manualAmount) && (
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
            <Text className="text-sm font-semibold text-foreground mb-4">Transaction Preview</Text>

            <View className="gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <Text className="text-sm text-muted">Amount</Text>
                <Text className="text-lg font-bold text-primary">
                  KES {(mode === "voice" ? (parsedData.amount || 0) : (parseInt(manualAmount) || 0)).toLocaleString()}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <Text className="text-sm text-muted">Description</Text>
                <Text className="text-sm font-semibold text-foreground flex-1 text-right ml-2">
                  {mode === "voice" ? parsedData.description : manualDescription}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Category</Text>
                <View className="flex-row gap-2">
                  {TRANSACTION_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat}
                      className={`px-3 py-1 rounded-full border ${
                        parsedData.category === cat
                          ? "bg-primary border-primary"
                          : "bg-background border-border"
                      }`}
                      onPress={() =>
                        setParsedData((prev) => ({ ...prev, category: cat }))
                      }
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          parsedData.category === cat
                            ? "text-background"
                            : "text-foreground"
                        }`}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View className="flex-row gap-3 mb-6">
          <Pressable
            className="flex-1 bg-primary rounded-lg py-4 items-center"
            onPress={handleSaveTransaction}
            disabled={!((mode === "voice" && parsedData.amount) || (mode === "manual" && manualAmount))}
            style={({ pressed }) => [
              pressed && { opacity: 0.8 },
              !((mode === "voice" && parsedData.amount) || (mode === "manual" && manualAmount)) && {
                opacity: 0.5,
              },
            ]}
          >
            <View className="flex-row items-center gap-2">
              <MaterialIcons name="check" size={20} color="#000000" />
              <Text className="font-semibold text-background">Save Transaction</Text>
            </View>
          </Pressable>

          <Pressable
            className="flex-1 bg-error rounded-lg py-4 items-center"
            onPress={resetForm}
            style={({ pressed }) => [pressed && { opacity: 0.8 }]}
          >
            <View className="flex-row items-center gap-2">
              <MaterialIcons name="close" size={20} color="#ffffff" />
              <Text className="font-semibold text-white">Clear</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
