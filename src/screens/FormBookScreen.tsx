import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenProps } from "../navigation/typesNavigation";
import { useEffect, useState } from "react";
import { bookService } from "../services/bookService";
import { COLORS, formStyles, SIZES } from "../styles/appStyles";
import {
  BookFormState,
  BookPriority,
  BookStatus,
  PRIORITY_MAP,
  STATUS_MAP,
} from "../types/library";
import { LinearGradient } from "expo-linear-gradient";

type Props = ScreenProps<"FormBook">;

export const FormBookScreen = ({ route, navigation }: Props) => {
  const bookId = route.params?.id;
  const isEditing = !!bookId;

  const [form, setForm] = useState<BookFormState>({
    title: "",
    author: "",
    year: "",
    genre: "",
    status: "nuevo",
    priority: "media",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (key: keyof BookFormState, value: string) => {
    setForm({ ...form, [key]: value });
  };

  useEffect(() => {
    if (isEditing) {
      loadBookData();
    }
  }, [bookId]);

  const loadBookData = async () => {
    try {
      setIsLoading(true);
      const book = await bookService.getById(bookId!);
      if (book) {
        setForm({
          title: book.title,
          author: book.author,
          year: book.year.toString(),
          genre: book.genre,
          status: book.status,
          priority: book.priority,
        });
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo cargar la información del libro.");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (
      form.title.trim() === "" ||
      form.author.trim() === "" ||
      form.year.trim() === "" ||
      form.genre.trim() === ""
    ) {
      Alert.alert(
        "Campos incompletos",
        "Por favor, llena todos los campos de texto."
      );
      return;
    }

    const parsedYear = parseInt(form.year);
    if (
      isNaN(parsedYear) ||
      parsedYear < 1000 ||
      parsedYear > new Date().getFullYear() + 5
    ) {
      Alert.alert(
        "Año inválido",
        "Por favor, ingresa un año de publicación válido."
      );
      return;
    }

    try {
      setIsSaving(true);

      const bookData = {
        title: form.title.trim(),
        author: form.author.trim(),
        year: parsedYear,
        genre: form.genre.trim(),
        status: form.status,
        priority: form.priority,
      };

      if (isEditing) {
        await bookService.update(bookId!, bookData);
      } else {
        await bookService.create(bookData);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Ocurrió un problema al guardar el libro.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View
        style={[
          formStyles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={formStyles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={formStyles.title}>
          {isEditing ? "Editar Libro" : "Nuevo Libro"}
        </Text>

        <View style={{ marginBottom: SIZES.paddingLarge }}>
          <Text style={{ fontSize: SIZES.fontMedium, color: COLORS.textMedium }}>
            {isEditing
              ? "Modifica la información del libro"
              : "Completa la información para agregar un libro a tu biblioteca"}
          </Text>
        </View>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Título *</Text>
          <TextInput
            style={formStyles.input}
            placeholder="Ej. Clean Code"
            placeholderTextColor={COLORS.textLight}
            value={form.title}
            onChangeText={(value) => handleInputChange("title", value)}
          />
        </View>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Autor *</Text>
          <TextInput
            style={formStyles.input}
            placeholder="Ej. Robert C. Martin"
            placeholderTextColor={COLORS.textLight}
            value={form.author}
            onChangeText={(value) => handleInputChange("author", value)}
          />
        </View>

        <View style={{ flexDirection: "row", gap: 16, marginBottom: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={formStyles.label}>Año *</Text>
            <TextInput
              style={formStyles.input}
              placeholder="Ej. 2008"
              placeholderTextColor={COLORS.textLight}
              value={form.year}
              onChangeText={(value) => handleInputChange("year", value)}
              keyboardType="numeric"
              maxLength={4}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={formStyles.label}>Género *</Text>
            <TextInput
              style={formStyles.input}
              placeholder="Ej. Tecnología"
              placeholderTextColor={COLORS.textLight}
              value={form.genre}
              onChangeText={(value) => handleInputChange("genre", value)}
            />
          </View>
        </View>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Estado Inicial</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(Object.keys(STATUS_MAP) as BookStatus[]).map((key) => {
              const isSelected = form.status === key;
              const mapData = STATUS_MAP[key];
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleInputChange("status", key)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: isSelected
                      ? mapData.color
                      : COLORS.borderColor,
                    backgroundColor: isSelected ? mapData.color : "transparent",
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? COLORS.white : COLORS.textMedium,
                      fontWeight: isSelected ? "bold" : "500",
                    }}
                  >
                    {mapData.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Prioridad de lectura</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(Object.keys(PRIORITY_MAP) as BookPriority[]).map((key) => {
              const isSelected = form.priority === key;
              const mapData = PRIORITY_MAP[key];
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleInputChange("priority", key)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isSelected
                      ? mapData.color
                      : COLORS.borderColor,
                    backgroundColor: isSelected ? mapData.color : "transparent",
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? COLORS.white : COLORS.textMedium,
                      fontWeight: isSelected ? "bold" : "500",
                    }}
                  >
                    {mapData.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity
          style={formStyles.saveButton}
          activeOpacity={0.8}
          onPress={handleSave}
          disabled={isSaving}
        >
          <LinearGradient
            colors={
              isSaving
                ? [COLORS.textLight, COLORS.textLight]
                : [COLORS.gradientStart, COLORS.gradientEnd]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={formStyles.saveButtonContent}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={formStyles.saveButtonText}>
                {isEditing ? "Guardar Cambios" : "Crear Libro"}
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={formStyles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={isSaving}
        >
          <Text style={formStyles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
