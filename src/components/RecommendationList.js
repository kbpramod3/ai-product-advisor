import React from "react";
import { FlatList, View, Text } from "react-native";
import ProductCard from "./ProductCard";

export default function RecommendationList({ items }) {
  if (!items || items.length === 0) {
    return (
      <View style={{ alignItems: "center", paddingTop: 32 }}>
        <Text style={{ color: "#64748B" }}>No recommendations yet. Try describing your needs above.</Text>
      </View>
    );
  }
  return (
    <FlatList
      data={items}
      keyExtractor={(x, i) => x.product.id + String(i)}
      contentContainerStyle={{ paddingVertical: 8 }}
      renderItem={({ item, index }) => (
        <ProductCard
          product={item.product}
          rank={index + 1}
          score={item.score}
          matchedAttributes={item.matchedAttributes}
        />
      )}
    />
  );
}
