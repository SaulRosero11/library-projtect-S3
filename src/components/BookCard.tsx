import React, { useRef } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { Ionicons } from "@expo/vector-icons";

import { listStyles, COLORS } from "../styles/appStyles";
import { Book, BookStatus, PRIORITY_MAP, STATUS_MAP } from "../types/library";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type NextStatusInfo = {
  next: BookStatus;
  label: string;
  icon: IoniconName;
  color: string;
};

interface BookCardProps {
  book: Book;
  onPress: () => void;
  onChangeStatus: (bookId: number, newStatus: BookStatus) => void;
  onSwipeOpen: (ref: Swipeable) => void;
  onDelete: (bookId: number) => void;
}

export const BookCard = ({
  book,
  onPress,
  onChangeStatus,
  onSwipeOpen,
  onDelete,
}: BookCardProps) => {
  const swipeableRef = useRef<Swipeable>(null);

  const status = STATUS_MAP[book.status];
  const priority = PRIORITY_MAP[book.priority];

  const getNextStatusInfo = (currentStatus: BookStatus): NextStatusInfo | null => {
    switch (currentStatus) {
      case "nuevo":
        return {
          next: "en_lectura",
          label: "Iniciar",
          icon: "play",
          color: COLORS.primary,
        };
      case "en_lectura":
        return {
          next: "finalizado",
          label: "Finalizar",
          icon: "checkmark-done-outline",
          color: COLORS.success,
        };
      case "pausado":
        return {
          next: "en_lectura",
          label: "Iniciar",
          icon: "play",
          color: COLORS.primary,
        };
      default:
        return null;
    }
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const nextInfo = getNextStatusInfo(book.status);

    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View style={{ width: 260, flexDirection: "row", marginBottom: 16 }}>
        {nextInfo && (
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: nextInfo.color,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 16,
              marginLeft: 0,
            }}
            onPress={() => {
              swipeableRef.current?.close();
              onChangeStatus(book.id!, nextInfo.next);
            }}
          >
            <Animated.View
              style={{ transform: [{ scale }], alignItems: "center" }}
            >
              <Ionicons
                name={nextInfo.icon}
                size={26}
                color={COLORS.white}
              />
              <Text
                style={{
                  color: COLORS.white,
                  fontWeight: "bold",
                  marginTop: 4,
                  fontSize: 11,
                }}
              >
                {nextInfo.label}
              </Text>
            </Animated.View>
          </TouchableOpacity>
        )}
        {(book.status === "pausado" || nextInfo) && (
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: COLORS.warning,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 16,
              marginLeft: 0,
            }}
            onPress={() => {
              swipeableRef.current?.close();
              onChangeStatus(book.id!, "pausado");
            }}
          >
            <Animated.View
              style={{ transform: [{ scale }], alignItems: "center" }}
            >
              <Ionicons name="pause" size={26} color={COLORS.white} />
              <Text
                style={{
                  color: COLORS.white,
                  fontWeight: "bold",
                  marginTop: 4,
                  fontSize: 11,
                }}
              >
                Pausar
              </Text>
            </Animated.View>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.danger,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 16,
          }}
          onPress={() => {
            swipeableRef.current?.close();
            onDelete(book.id!);
          }}
        >
          <Animated.View
            style={{ transform: [{ scale }], alignItems: "center" }}
          >
            <Ionicons name="trash-outline" size={26} color={COLORS.white} />
            <Text
              style={{
                color: COLORS.white,
                fontWeight: "bold",
                marginTop: 4,
                fontSize: 11,
              }}
            >
              Eliminar
            </Text>
          </Animated.View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      friction={2}
      overshootLeft={false}
      overshootRight={false}
      leftThreshold={40}
      rightThreshold={40}
      renderRightActions={renderRightActions}
      onSwipeableWillOpen={() => {
        if (swipeableRef.current) {
          onSwipeOpen(swipeableRef.current);
        }
      }}
    >
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        <View style={listStyles.card}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={listStyles.cardTitle} numberOfLines={1}>
                {book.title}
              </Text>
              <Text style={listStyles.cardDetail}>{book.author}</Text>
              <Text style={listStyles.cardMeta}>
                {book.genre} • {book.year}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end", gap: 6 }}>
              <View
                style={{
                  backgroundColor: status.color,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: COLORS.white,
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                >
                  {status.label}
                </Text>
              </View>
              <View
                style={{
                  borderColor: priority.color,
                  borderWidth: 1,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: priority.color,
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                >
                  {priority.label}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
};
