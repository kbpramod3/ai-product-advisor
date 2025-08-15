import React, { useMemo, useState } from "react";
import { SafeAreaView, View, TextInput, Text, TouchableOpacity, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform } from "react-native";
import RecommendationList from "./src/components/RecommendationList";
import { aiRankProducts } from "./src/services/ai";
import { PRODUCT_CATALOG } from "./src/data/productCatalog";
import { localRank } from "./src/utils/ranking";
import { GEMINI_API_KEY } from "./api";

export default function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recs, setRecs] = useState([]);

  const apiKey = GEMINI_API_KEY || "";

  const handleSubmit = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      let result;
      if (apiKey) {
        result = await aiRankProducts(query, PRODUCT_CATALOG, apiKey);
      } else {
        result = localRank(query, PRODUCT_CATALOG);
      }
      setRecs(result);
    } catch (e) {
      console.error(e);
      setError(e?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1220" }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={{ padding: 16, gap: 12 }}>
          <Text style={{ color: "#E2E8F0", fontSize: 22, fontWeight: "700" }}>AI Product Advisor</Text>
          <Text style={{ color: "#94A3B8", fontSize: 14 }}>
            Describe what you need in plain English. Example: “remote car.”
          </Text>

          <View style={{ backgroundColor: "#111827", borderRadius: 16, padding: 12, borderWidth: 1, borderColor: "#1F2937" }}>
            <TextInput
              multiline
              placeholder="Type your needs…"
              placeholderTextColor="#64748B"
              value={query}
              onChangeText={setQuery}
              style={{ minHeight: 80, color: "#E5E7EB", fontSize: 16 }}
              returnKeyType="done"
            />
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <Text style={{ color: "#94A3B8", fontSize: 12 }}>
                {apiKey ? "Using Gemini (live)" : "Using local fallback (offline)"}
              </Text>
              <TouchableOpacity
                onPress={handleSubmit}
                style={{ backgroundColor: "#22C55E", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999 }}
                disabled={loading}
              >
                <Text style={{ color: "#052e16", fontWeight: "700" }}>{loading ? "Thinking…" : "Get Recommendations"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {error ? <Text style={{ color: "#FCA5A5" }}>{String(error)}</Text> : null}
        </View>

        <View style={{ flex: 1 }}>
          {loading ? (
            <View style={{ alignItems: "center", justifyContent: "center", flex: 1 }}>
              <ActivityIndicator />
              <Text style={{ color: "#94A3B8", marginTop: 8 }}>Comparing your needs with products…</Text>
            </View>
          ) : (
            <RecommendationList items={recs} />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
