const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://127.0.0.1:3001";

export const CONFIG = {
  BRAND: {
    NAME: "Wopaa",
    TAGLINE: "Considered goods for everyday rituals.",
    EMAIL: "hello@wopaa.com",
    LOCATION: "Portland, Oregon",
  },
  API_BASE_URL: rawApiUrl.replace(/\/+$/, ""),
  STORAGE_KEYS: {
    ACCESS_TOKEN: "wopaa.accessToken",
    REFRESH_TOKEN: "wopaa.refreshToken",
    LOCAL_CART: "wopaa.localCart.v1",
    LOCAL_ORDERS: "wopaa.localOrders.v1",
  },
  SESSION_KEYS: {
    OPENING_SEEN: "wopaa.openingSeen.v1",
  },
  SHIPPING: {
    STANDARD_CENTS: 1200,
    FREE_THRESHOLD_CENTS: 15000,
    TAX_RATE: 0.0825,
  },
  ROUTES: {
    HOME: "/",
    LOGIN: "/login",
    REGISTER: "/register",
    DASHBOARD: "/dashboard",
    CART: "/dashboard/cart",
  },
  ENDPOINTS: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    USERS: "/users",
    CUSTOMERS: "/customers",
    ADDRESSES: "/addresses",
    CATEGORIES: "/categories",
    PRODUCTS: "/products",
    VARIANTS: "/product-variants",
    CARTS: "/carts",
    CART_ITEMS: "/cart_items",
    ORDERS: "/orders",
    ORDER_DETAILS: "/orderdetails",
    PAYMENTS: "/payments",
  },
} as const;

export type AppRoute = (typeof CONFIG.ROUTES)[keyof typeof CONFIG.ROUTES];
