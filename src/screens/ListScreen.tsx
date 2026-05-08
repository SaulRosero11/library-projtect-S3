import {
  Alert,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenProps } from "../navigation/typesNavigation";
import { COLORS, listStyles, SIZES } from "../styles/appStyles";
import { Book, BookStatus } from "../types/library";
import { useCallback, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Swipeable } from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import { BookCard } from "../components/BookCard";
import { useFocusEffect } from "@react-navigation/native";
import { bookService } from "../services/bookService";

type Props = ScreenProps<"List">;

export const ListScreen = ({ navigation }: Props) => {
  const openSwipeableRef = useRef<Swipeable | null>(null);

  const [books, setBooks] = useState<Book[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleStatusChange = async (bookId: number, newStatus: BookStatus) => {
    try {
      await bookService.updateState(bookId, newStatus);

      setBooks((prevBooks) =>
        prevBooks.map((book) =>
          book.id === bookId ? { ...book, status: newStatus } : book
        )
      );
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar el estado del libro.");
      console.error(error);
    }
  };

  const handleDeleteBook = async (bookId: number) => {
    Alert.alert(
      "Eliminar Libro",
      "¿Estás seguro de que deseas eliminar este libro? Se perderán sus notas asociadas.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await bookService.delete(bookId);
              setBooks((prevBooks) =>
                prevBooks.filter((book) => book.id !== bookId)
              );
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar el libro.");
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const handleSwipeOpen = (ref: Swipeable) => {
    if (openSwipeableRef.current && openSwipeableRef.current !== ref) {
      openSwipeableRef.current.close();
    }

    openSwipeableRef.current = ref;
  };

  // useFocusEffect recarga los libros cada vez que la pantalla vuelve a estar activa
  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [])
  );

  const loadBooks = async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await bookService.getAll();
      setBooks(data);
    } catch (error) {
      Alert.alert("Error", "No se pueden cargar los libros");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = books.filter((book) => {
    const query = searchText.toLocaleLowerCase();
    return (
      book.title.toLocaleLowerCase().includes(query) ||
      book.author.toLocaleLowerCase().includes(query)
    );
  });

  return (
    <View style={listStyles.container}>
      <View style={listStyles.searchContainer}>
        <TextInput
          style={listStyles.searchInput}
          placeholder="Buscar por título o autor..."
          placeholderTextColor={COLORS.textLight}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <View style={{ paddingHorizontal: SIZES.paddingMedium, paddingBottom: 8 }}>
        <Text style={{ color: COLORS.textMedium, fontSize: SIZES.fontSmall }}>
          {searchText
            ? `${filteredBooks.length} resultado(s) para "${searchText}"`
            : `${books.length} libro(s) en tu biblioteca`}
        </Text>
      </View>

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id!.toString()}
        contentContainerStyle={listStyles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={listStyles.emptyText}>
            {loading
              ? "Cargando..."
              : searchText
              ? "No se encontraron libros"
              : "Todavía no hay libros. ¡Registra tu primer libro!"}
          </Text>
        }
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => navigation.navigate("BookDetail", { id: item.id! })}
            onChangeStatus={handleStatusChange}
            onSwipeOpen={handleSwipeOpen}
            onDelete={handleDeleteBook}
          />
        )}
      />

      <TouchableOpacity
        style={listStyles.fab}
        activeOpacity={0.8}
        onPress={() => navigation.navigate("FormBook", {})}
      >
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={listStyles.fabContent}
        >
          <Ionicons name="add" size={32} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};
