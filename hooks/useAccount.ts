"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import { readLocalOrders } from "@/lib/local-store";
import { getSessionUser } from "@/lib/auth";
import type {
  Address,
  AddressInput,
  Customer,
  CustomerProfileInput,
  Order,
  OrderItem,
  Payment,
} from "@/lib/types";
import { useAuth } from "./useAuth";

interface AccountState {
  customer: Customer | null;
  addresses: Address[];
  orders: Order[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

const EMPTY: AccountState = {
  customer: null,
  addresses: [],
  orders: [],
  loading: false,
  loaded: false,
  error: null,
};

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (
    value &&
    typeof value === "object" &&
    Array.isArray((value as { data?: unknown }).data)
  ) {
    return (value as { data: T[] }).data;
  }
  return [];
}

function withDemoOrders(userId: number, orders: Order[]): Order[] {
  const local = readLocalOrders(userId).map((record) => ({
    ...record.order,
    items: record.items,
    payment: record.payment,
    shipping_address: record.shipping_address,
    billing_address: record.billing_address,
    is_demo: true,
  }));

  return [...local, ...orders].sort((a, b) => {
    const left = a.created_at ? new Date(a.created_at).getTime() : 0;
    const right = b.created_at ? new Date(b.created_at).getTime() : 0;
    return right - left;
  });
}

export function useAccount() {
  const { user } = useAuth();
  const [state, setState] = useState<AccountState>(EMPTY);

  const reload = useCallback(async () => {
    const current = getSessionUser();

    if (!current) {
      setState({ ...EMPTY, loaded: true });
      return;
    }

    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    try {
      const customer = await apiClient<Customer | null>(
        `${CONFIG.ENDPOINTS.CUSTOMERS}/user/${current.id}`,
        { requiresAuth: true }
      );

      if (!customer?.id) {
        setState({
          customer: null,
          addresses: [],
          orders: withDemoOrders(current.id, []),
          loading: false,
          loaded: true,
          error: null,
        });
        return;
      }

      const [addressesResult, ordersResult, itemsResult, paymentsResult] =
        await Promise.allSettled([
          apiClient<Address[]>(CONFIG.ENDPOINTS.ADDRESSES, {
            requiresAuth: true,
          }),
          apiClient<Order[]>(CONFIG.ENDPOINTS.ORDERS, {
            requiresAuth: true,
          }),
          apiClient<OrderItem[]>(CONFIG.ENDPOINTS.ORDER_DETAILS, {
            requiresAuth: true,
          }),
          apiClient<Payment[]>(CONFIG.ENDPOINTS.PAYMENTS, {
            requiresAuth: true,
          }),
        ]);

      const addresses = (
        addressesResult.status === "fulfilled"
          ? asArray<Address>(addressesResult.value)
          : []
      ).filter((address) => address.customer_id === customer.id);

      const addressById = new Map(
        addresses.map((address) => [address.id, address])
      );

      const rawOrders = (
        ordersResult.status === "fulfilled"
          ? asArray<Order>(ordersResult.value)
          : []
      ).filter((order) => order.customer_id === customer.id);

      const rawItems =
        itemsResult.status === "fulfilled"
          ? asArray<OrderItem>(itemsResult.value)
          : [];

      const rawPayments =
        paymentsResult.status === "fulfilled"
          ? asArray<Payment>(paymentsResult.value)
          : [];

      const orders: Order[] = rawOrders.map((order) => {
        const payments = rawPayments.filter(
          (payment) => payment.order_id === order.id
        );
        const payment =
          payments.find((entry) => entry.status === "succeeded") ??
          payments.find((entry) => entry.status === "initiated") ??
          payments[0] ??
          null;

        return {
          ...order,
          items: rawItems.filter((item) => item.order_id === order.id),
          payment,
          shipping_address:
            (order.shipping_address_id
              ? addressById.get(order.shipping_address_id)
              : null) ?? null,
          billing_address:
            (order.billing_address_id
              ? addressById.get(order.billing_address_id)
              : null) ?? null,
        };
      });

      setState({
        customer,
        addresses,
        orders: withDemoOrders(current.id, orders),
        loading: false,
        loaded: true,
        error: null,
      });
    } catch (error) {
      setState((previous) => ({
        ...previous,
        orders: withDemoOrders(
          current.id,
          previous.orders.filter((order) => !order.is_demo)
        ),
        loading: false,
        loaded: true,
        error:
          error instanceof Error
            ? error.message
            : "We could not load your account. Please try again.",
      }));
    }
  }, []);

  useEffect(() => {
    if (user) {
      void reload();
    } else {
      setState({ ...EMPTY, loaded: true });
    }
  }, [user?.id, reload]);

  const unsetOtherDefaults = useCallback(
    async (
      field: "is_default_shipping" | "is_default_billing",
      excludeId?: number
    ) => {
      const targets = state.addresses.filter(
        (address) => address.id !== excludeId && Boolean(address[field])
      );

      await Promise.all(
        targets.map((address) =>
          apiClient(`${CONFIG.ENDPOINTS.ADDRESSES}/${address.id}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify({ [field]: false }),
          })
        )
      );
    },
    [state.addresses]
  );

  const createCustomer = useCallback(
    async (profile: CustomerProfileInput) => {
      const current = getSessionUser();
      if (!current) {
        throw new Error("Please sign in to complete your profile.");
      }

      const customer = await apiClient<Customer>(CONFIG.ENDPOINTS.CUSTOMERS, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          user_id: current.id,
          ...profile,
          marketing_opt_in: Boolean(profile.marketing_opt_in),
        }),
      });

      if (customer?.id) {
        try {
          await apiClient(CONFIG.ENDPOINTS.CARTS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify({ customer_id: customer.id }),
          });
        } catch {
          // A cart may already exist; the bag view will reuse it.
        }
      }

      await reload();
      return customer;
    },
    [reload]
  );

  const updateCustomerProfile = useCallback(
    async (profile: CustomerProfileInput) => {
      if (!state.customer) {
        throw new Error("Create your customer profile first.");
      }

      const customer = await apiClient<Customer>(
        `${CONFIG.ENDPOINTS.CUSTOMERS}/${state.customer.id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            ...profile,
            marketing_opt_in: Boolean(profile.marketing_opt_in),
          }),
        }
      );

      await reload();
      return customer;
    },
    [reload, state.customer]
  );

  const createAddress = useCallback(
    async (input: AddressInput) => {
      if (!state.customer) {
        throw new Error("Create your customer profile before adding addresses.");
      }

      if (input.is_default_shipping) {
        await unsetOtherDefaults("is_default_shipping");
      }
      if (input.is_default_billing) {
        await unsetOtherDefaults("is_default_billing");
      }

      const address = await apiClient<Address>(CONFIG.ENDPOINTS.ADDRESSES, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          ...input,
          customer_id: state.customer.id,
          is_default_shipping: Boolean(input.is_default_shipping),
          is_default_billing: Boolean(input.is_default_billing),
        }),
      });

      await reload();
      return address;
    },
    [reload, state.customer, unsetOtherDefaults]
  );

  const updateAddress = useCallback(
    async (id: number, input: Partial<AddressInput>) => {
      if (input.is_default_shipping) {
        await unsetOtherDefaults("is_default_shipping", id);
      }
      if (input.is_default_billing) {
        await unsetOtherDefaults("is_default_billing", id);
      }

      const address = await apiClient<Address>(
        `${CONFIG.ENDPOINTS.ADDRESSES}/${id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(input),
        }
      );

      await reload();
      return address;
    },
    [reload, unsetOtherDefaults]
  );

  const deleteAddress = useCallback(
    async (id: number) => {
      await apiClient(`${CONFIG.ENDPOINTS.ADDRESSES}/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      await reload();
    },
    [reload]
  );

  return {
    ...state,
    reload,
    createCustomer,
    updateCustomerProfile,
    createAddress,
    updateAddress,
    deleteAddress,
  };
}
