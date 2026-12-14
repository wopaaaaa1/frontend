export type AttributeMap = Record<string, string>;

export interface User {
  id: number;
  username: string;
  role: string;
  created_at?: string;
}

export interface SessionUser {
  id: number;
  username: string;
  role: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export type Gender = "male" | "female" | "non_binary" | "prefer_not_to_say";

export interface Customer {
  id: number;
  user_id: number;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  email: string;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: Gender | string | null;
  company_name?: string | null;
  tax_id?: string | null;
  marketing_opt_in?: boolean | number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Address {
  id: number;
  customer_id: number;
  label?: string | null;
  recipient_name: string;
  contact_phone?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state_province?: string | null;
  postal_code: string;
  country_code: string;
  is_default_shipping?: boolean | number | null;
  is_default_billing?: boolean | number | null;
}

export type AddressInput = Omit<Address, "id" | "customer_id">;

export interface Category {
  id: number;
  parent_id?: number | null;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  category_id?: number | null;
  title: string;
  slug: string;
  description?: string | null;
  is_active?: boolean | number | null;
  created_at?: string;
  is_demo?: boolean;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  attributes: string | AttributeMap | null;
  price_cents: number;
  currency: string;
  stock_quantity: number;
  is_active?: boolean | number | null;
  is_demo?: boolean;
}

export interface CatalogueProduct extends Product {
  variants: ProductVariant[];
  category?: Category | null;
}

export interface Catalogue {
  products: CatalogueProduct[];
  categories: Category[];
  source: "live" | "demo";
}

export interface Cart {
  id: number;
  customer_id: number;
}

export interface CartItem {
  id: number;
  cart_id: number;
  variant_id: number;
  quantity: number;
  is_demo?: boolean;
}

export interface HydratedCartItem extends CartItem {
  product: Product;
  variant: ProductVariant;
  attributes: AttributeMap;
  line_total_cents: number;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export interface Order {
  id: number;
  order_number: string;
  customer_id: number;
  shipping_address_id?: number | null;
  billing_address_id?: number | null;
  status: OrderStatus | string;
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  currency: string;
  notes?: string | null;
  created_at?: string;
  is_demo?: boolean;
  items?: OrderItem[];
  payment?: Payment | null;
  shipping_address?: Address | null;
  billing_address?: Address | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  variant_id?: number | null;
  product_title_snapshot: string;
  sku_snapshot: string;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
}

export type PaymentStatus = "initiated" | "succeeded" | "failed" | "refunded";

export interface Payment {
  id: number;
  order_id: number;
  provider: string;
  provider_transaction_id?: string | null;
  amount_cents: number;
  currency: string;
  status: PaymentStatus | string;
  paid_at?: string | null;
}

export interface CustomerProfileInput {
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  email: string;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: Gender | string | null;
  company_name?: string | null;
  tax_id?: string | null;
  marketing_opt_in?: boolean;
}

export interface RegistrationInput extends CustomerProfileInput {
  username: string;
  password: string;
}

export interface LocalOrderRecord {
  order: Order;
  items: OrderItem[];
  payment: Payment | null;
  shipping_address: Address | null;
  billing_address: Address | null;
  is_demo: true;
  saved_at: string;
}

export interface CheckoutTotals {
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
}
