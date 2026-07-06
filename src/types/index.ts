// app types
export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  inStock: boolean;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
};

export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  backgroundColor: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

// auth types
export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type LoginResponse = {
  token: string;
  user: AuthUser;
};
