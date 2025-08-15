import React from "react";
import { View, Text } from "react-native";

export default function ProductCard({ product, rank, score, matchedAttributes }) {
  return (
    <View style={{ backgroundColor: "#0f172a", borderRadius: 16, marginHorizontal: 16, marginBottom: 12, padding: 14, borderWidth: 1, borderColor: "#1f2937" }}>
      <Text style={{ color: "#e5e7eb", fontSize: 16, fontWeight: "700" }}>{rank}. {product.product_name}</Text>
      <Text style={{ color: "#94a3b8", fontSize: 12, marginTop: 2 }}>{product.brand} • {product.category} • ₹{product.price.toLocaleString("en-IN")}</Text>
      <Text style={{ color: "#e5e7eb", fontSize: 12, marginTop: 2  }}>{product.description}</Text> 
      <Text style={{ color: "#cbd5e1", marginTop: 8 }}>{score}</Text>
      {matchedAttributes && matchedAttributes.length > 0 ? (
        <Text style={{ color: "#22c55e", marginTop: 6 }}>Matched: {matchedAttributes.join(", ")}</Text>
      ) : null}
    </View>
  );
}
