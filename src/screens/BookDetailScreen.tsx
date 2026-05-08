import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenProps } from "../navigation/typesNavigation";
import {
  Book,
  BookNote,
  NOTE_TYPE_MAP,
  PRIORITY_MAP,
  STATUS_MAP,
} from "../types/library";
import { useCallback, useState } from "react";
import { bookService } from "../services/bookService";
import { noteService } from "../services/noteService";
import { useFocusEffect } from "@react-navigation/native";
import { COLORS, detailStyles, SIZES } from "../styles/appStyles";
import { Ionicons } from "@expo/vector-icons";

type Props = ScreenProps<"BookDetail">;

export const BookDetailScreen = ({ route, navigation }: Props) => {
  const { id } = route.params;

  const [book, setBook] = useState<Book | null>(null);
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [id])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [fetchedBook, fetchedNotes] = await Promise.all([
        bookService.getById(id),
        noteService.getByBookId(id),
      ]);

      if (fetchedBook) setBook(fetchedBook);
      setNotes(fetchedNotes);
    } catch (error) {
      Alert.alert("Error", "No se pudo cargar la información.");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteBook = () => {
    Alert.alert(
      "Eliminar Libro",
      "¿Estás seguro de que deseas eliminar este libro? Se perderán todas tus notas.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await bookService.delete(id);
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar el libro.");
            }
          },
        },
      ]
    );
  };

  if (isLoading || !book) {
    return (
      <View
        style={[
          detailStyles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const status = STATUS_MAP[book.status] || STATUS_MAP["nuevo"];
  const priority = PRIORITY_MAP[book.priority] || PRIORITY_MAP["media"];

  return (
    <ScrollView
      style={detailStyles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={detailStyles.card}>
        <Text style={detailStyles.title}>{book.title}</Text>

        <View style={detailStyles.field}>
          <Text style={detailStyles.label}>Autor</Text>
          <Text style={detailStyles.value}>{book.author}</Text>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View style={[detailStyles.field, { flex: 1 }]}>
            <Text style={detailStyles.label}>Año</Text>
            <Text style={detailStyles.value}>{book.year}</Text>
          </View>
          <View style={[detailStyles.field, { flex: 1 }]}>
            <Text style={detailStyles.label}>Género</Text>
            <Text style={detailStyles.value}>{book.genre}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
          <View style={[localStyles.badge, { backgroundColor: status.color }]}>
            <Text style={localStyles.badgeText}>{status.label}</Text>
          </View>
          <View
            style={[
              localStyles.badge,
              {
                backgroundColor: "transparent",
                borderWidth: 1,
                borderColor: priority.color,
              },
            ]}
          >
            <Text style={[localStyles.badgeText, { color: priority.color }]}>
              {priority.label}
            </Text>
          </View>
        </View>

        <View style={detailStyles.buttonContainer}>
          <TouchableOpacity
            style={[
              detailStyles.editButton,
              { backgroundColor: COLORS.primary },
            ]}
            onPress={() => navigation.navigate("FormBook", { id: book.id })}
          >
            <Text style={detailStyles.editButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={detailStyles.deleteButton}
            onPress={handleDeleteBook}
          >
            <Text style={detailStyles.deleteButtonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ marginTop: SIZES.paddingLarge, marginBottom: 100 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: SIZES.fontLarge,
              fontWeight: "bold",
              color: COLORS.textPrimary,
            }}
          >
            Mis Notas ({notes.length})
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("FormNote", { idBook: book.id })}
            style={{
              padding: 8,
              backgroundColor: COLORS.primary,
              borderRadius: 8,
            }}
          >
            <Ionicons name="add" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {notes.length === 0 ? (
          <Text
            style={{
              color: COLORS.textLight,
              fontStyle: "italic",
              textAlign: "center",
              marginTop: 20,
            }}
          >
            Aún no tienes notas. ¡Agrega tu primera frase o aprendizaje!
          </Text>
        ) : (
          notes.map((note) => {
            const noteTypeInfo =
              NOTE_TYPE_MAP[note.note_type] || NOTE_TYPE_MAP["idea"];
            return (
              <View key={note.id} style={localStyles.noteCard}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      color: noteTypeInfo.color,
                      fontWeight: "bold",
                      fontSize: 12,
                      textTransform: "uppercase",
                    }}
                  >
                    {noteTypeInfo.label}
                  </Text>
                  {note.page_number && (
                    <Text style={{ color: COLORS.textLight, fontSize: 12 }}>
                      Pág. {note.page_number}
                    </Text>
                  )}
                </View>
                <Text
                  style={{
                    color: COLORS.textPrimary,
                    fontSize: SIZES.fontMedium,
                    lineHeight: 24,
                  }}
                >
                  {note.note_type === "frase"
                    ? `"${note.content}"`
                    : note.content}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
};

const localStyles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  noteCard: {
    backgroundColor: COLORS.cardBg,
    padding: SIZES.paddingMedium,
    borderRadius: SIZES.borderRadius,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderColor,
  },
});
