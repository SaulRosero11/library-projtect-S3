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
import { NOTE_TYPE_MAP, NoteFormState, NoteType } from "../types/library";
import { noteService } from "../services/noteService";
import { COLORS, formStyles } from "../styles/appStyles";
import { LinearGradient } from "expo-linear-gradient";

type Props = ScreenProps<"FormNote">;

export const FormNoteScreen = ({ route, navigation }: Props) => {
  const { idNote, idBook } = route.params;
  const isEditing = !!idNote;

  const [form, setForm] = useState<NoteFormState>({
    note_type: "idea",
    content: "",
    page_number: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (key: keyof NoteFormState, value: string) => {
    setForm({ ...form, [key]: value });
  };

  useEffect(() => {
    if (isEditing) {
      loadNoteData();
    }
  }, [idNote]);

  const loadNoteData = async () => {
    try {
      setIsLoading(true);
      const note = await noteService.getById(idNote!);
      if (note) {
        setForm({
          note_type: note.note_type,
          content: note.content,
          page_number: note.page_number ? note.page_number.toString() : "",
        });
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo cargar la nota.");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (form.content.trim() === "") {
      Alert.alert(
        "Campo vacío",
        "El contenido de la nota no puede estar vacío."
      );
      return;
    }

    const parsedPage =
      form.page_number.trim() !== "" ? parseInt(form.page_number) : null;

    if (parsedPage !== null && (isNaN(parsedPage) || parsedPage < 0)) {
      Alert.alert(
        "Página inválida",
        "Ingresa un número de página válido o déjalo en blanco."
      );
      return;
    }

    try {
      setIsSaving(true);

      if (isEditing) {
        await noteService.update(
          idNote!,
          form.note_type,
          form.content.trim(),
          parsedPage
        );
      } else {
        await noteService.create({
          book_id: idBook,
          note_type: form.note_type,
          content: form.content.trim(),
          page_number: parsedPage,
        });
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Ocurrió un problema al guardar la nota.");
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
          {isEditing ? "Editar Nota" : "Nueva Nota"}
        </Text>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Tipo de apunte</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(Object.keys(NOTE_TYPE_MAP) as NoteType[]).map((key) => {
              const isSelected = form.note_type === key;
              const mapData = NOTE_TYPE_MAP[key];
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => handleInputChange("note_type", key)}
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
          <Text style={formStyles.label}>Contenido *</Text>
          <TextInput
            style={[
              formStyles.input,
              { minHeight: 120, textAlignVertical: "top" },
            ]}
            placeholder={
              form.note_type === "frase"
                ? "Ej. El código limpio siempre parece que fue escrito por alguien a quien le importa..."
                : "Escribe tu idea o aprendizaje aquí..."
            }
            placeholderTextColor={COLORS.textLight}
            value={form.content}
            onChangeText={(value) => handleInputChange("content", value)}
            multiline={true}
            numberOfLines={5}
          />
        </View>

        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Página (Opcional)</Text>
          <TextInput
            style={formStyles.input}
            placeholder="Ej. 42"
            placeholderTextColor={COLORS.textLight}
            value={form.page_number}
            onChangeText={(value) => handleInputChange("page_number", value)}
            keyboardType="numeric"
            maxLength={5}
          />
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
                {isEditing ? "Guardar Cambios" : "Agregar Nota"}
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
