export type HomeStackParamList = {
  HomeScreen: undefined;
  ProductDetailScreen: { productId: string };
};
export type SearchStackParamList = {
  SearchScreen: undefined;
  ProductDetailScreen: { productId: string };
};
export type CartStackParamList = {
  CartScreen: undefined;
  OrderConfirmScreen: undefined;
};
export type ProfileStackParamList = {
  ProfileScreen: undefined;
  OrderHistoryScreen: undefined;
};

export type TabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  CartTab: undefined;
  ProfileTab: undefined;
};
