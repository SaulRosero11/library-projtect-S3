import { createStackNavigator } from "@react-navigation/stack";
import { RootStackParamList } from "./typesNavigation";
import { ListScreen } from "../screens/ListScreen";
import { BookDetailScreen } from "../screens/BookDetailScreen";
import { FormBookScreen } from "../screens/FormBookScreen";
import { FormNoteScreen } from "../screens/FormNoteScreen";
import { COLORS } from "../styles/appStyles";

const Stack = createStackNavigator<RootStackParamList>();

export const StackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="List"
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.primary,
          borderBottomEndRadius: 50,
          borderBottomStartRadius: 50,
        },
        headerTintColor: COLORS.white,
        headerTitleStyle: { fontWeight: "bold" },
        headerTitleAlign: "center",
      }}
    >
      <Stack.Screen
        name="List"
        component={ListScreen}
        options={{ title: "Mi Librería" }}
      />
      <Stack.Screen
        name="BookDetail"
        component={BookDetailScreen}
        options={{ title: "Detalle del Libro" }}
      />
      <Stack.Screen
        name="FormBook"
        component={FormBookScreen}
        options={({ route }) => ({
          title: route.params?.id ? "Editar Libro" : "Nuevo Libro",
        })}
      />
      <Stack.Screen
        name="FormNote"
        component={FormNoteScreen}
        options={({ route }) => ({
          title: route.params?.idNote ? "Editar Nota" : "Nueva Nota",
        })}
      />
    </Stack.Navigator>
  );
};
