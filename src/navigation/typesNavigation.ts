import { StackScreenProps } from "@react-navigation/stack";

export type RootStackParamList = {
  List: undefined;
  FormBook: { id?: number };
  BookDetail: { id: number };
  FormNote: { idNote?: number; idBook?: number };
};

export type ScreenProps<T extends keyof RootStackParamList> = StackScreenProps<
  RootStackParamList,
  T
>;
