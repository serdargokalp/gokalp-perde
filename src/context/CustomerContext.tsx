"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  CustomerProfile,
  Customer,
  UserAddress,
  CheckoutDraft,
  PRESEEDED_CUSTOMERS_MAP,
  cleanPhoneNumber,
  get10DigitPhoneNumber,
} from "@/types/customer";
import { getInitialOrders } from "@/data/seedOrders";

export interface CustomerContextType {
  customer: CustomerProfile | null;
  isCustomerLoggedIn: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  sendOtp: (phone: string) => Promise<{ success: boolean; message: string; debugCode?: string }>;
  verifyOtp: (phone: string, code: string) => Promise<{ success: boolean; message: string; customer?: CustomerProfile }>;
  logoutCustomer: () => void;
  logout: () => void;
  saveCustomerInfo: (info: Partial<CustomerProfile>) => void;
  updateProfile: (info: Partial<CustomerProfile>) => void;
  // Address helper functions
  addresses: UserAddress[];
  selectedAddress: UserAddress | null;
  selectedAddressId: string | null;
  selectAddress: (id: string) => void;
  addAddress: (address: Omit<UserAddress, "id">) => UserAddress;
  updateAddress: (id: string, address: Partial<UserAddress>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Registered Customer Instant Recognition
  recognizeCustomerByPhone: (phone: string) => CustomerProfile | null;

  // Mobile Checkout Draft & Persistence
  checkoutDraft: CheckoutDraft | null;
  saveCheckoutDraft: (draft: Partial<CheckoutDraft>) => void;
  clearCheckoutDraft: () => void;
  restoreCheckoutDraft: () => CheckoutDraft | null;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

const DRAFT_STORAGE_KEY = "gokalp_perde_checkout_draft";
const CUSTOMER_STORAGE_KEY = "gokalp_perde_customer";
const CUSTOMERS_DB_KEY = "gokalp_perde_customers_db";

// In-memory OTP storage for simulation
const otpCache: Record<string, string> = {};

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Helper to ensure customer always has valid, normalized addresses
  const normalizeCustomerAddresses = useCallback((cust: CustomerProfile): CustomerProfile => {
    let addresses = cust.addresses ? [...cust.addresses] : [];
    const phone10 = get10DigitPhoneNumber(cust.phone);

    // If pre-seeded VIP profile exists and has more addresses, merge them
    if (PRESEEDED_CUSTOMERS_MAP[phone10]) {
      const preseeded = PRESEEDED_CUSTOMERS_MAP[phone10];
      if (addresses.length === 0) {
        addresses = [...preseeded.addresses];
      } else {
        // Ensure preseeded addresses exist
        for (const pa of preseeded.addresses) {
          if (!addresses.some((a) => a.id === pa.id || (a.address === pa.address && a.city === pa.city))) {
            addresses.push(pa);
          }
        }
      }
    }

    // Fallback if only primary address string is present
    if (addresses.length === 0 && cust.address) {
      addresses = [
        {
          id: `addr-${Date.now()}`,
          title: "Kayıtlı Teslimat Adresim",
          address: cust.address,
          city: cust.city || "İstanbul",
          recipientName: cust.name || "",
          phone: cust.phone,
          isDefault: true,
          createdAt: new Date().toISOString(),
        },
      ];
    }

    // Ensure exactly one address has isDefault = true
    if (addresses.length > 0) {
      const hasDefault = addresses.some((a) => a.isDefault);
      if (!hasDefault) {
        addresses[0].isDefault = true;
      }
    }

    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

    return {
      ...cust,
      addresses,
      defaultAddressId: defaultAddr ? defaultAddr.id : undefined,
    };
  }, []);

  // Save checkout draft with localStorage persistence
  const saveCheckoutDraft = useCallback((draftPartial: Partial<CheckoutDraft>) => {
    setCheckoutDraft((prev) => {
      const updated: CheckoutDraft = {
        ...(prev || { lastUpdated: Date.now() }),
        ...draftPartial,
        lastUpdated: Date.now(),
      };
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
        }
      } catch (e) {
        console.error("Failed to save checkout draft to localStorage:", e);
      }
      return updated;
    });
  }, []);

  const clearCheckoutDraft = useCallback(() => {
    setCheckoutDraft(null);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to clear checkout draft:", e);
    }
  }, []);

  const restoreCheckoutDraft = useCallback((): CheckoutDraft | null => {
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed: CheckoutDraft = JSON.parse(raw);
          setCheckoutDraft(parsed);
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to restore checkout draft:", e);
    }
    return null;
  }, []);

  // Persist customer to localStorage
  const persistCustomer = useCallback((updated: CustomerProfile) => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(updated));
        if (updated.phone) {
          const phone10 = get10DigitPhoneNumber(updated.phone);
          const dbRaw = localStorage.getItem(CUSTOMERS_DB_KEY);
          const db: Record<string, CustomerProfile> = dbRaw ? JSON.parse(dbRaw) : {};
          db[phone10] = updated;
          localStorage.setItem(CUSTOMERS_DB_KEY, JSON.stringify(db));
        }
      }
    } catch (e) {
      console.error("Failed to persist customer profile:", e);
    }
  }, []);

  // Load existing session and draft on mount
  useEffect(() => {
    setIsMounted(true);
    try {
      if (typeof window !== "undefined") {
        // 1. Load active customer session
        const savedCustomer = localStorage.getItem(CUSTOMER_STORAGE_KEY);
        let activeCust: CustomerProfile | null = null;
        if (savedCustomer) {
          const parsed: CustomerProfile = JSON.parse(savedCustomer);
          activeCust = normalizeCustomerAddresses(parsed);
          setCustomer(activeCust);
          const def = activeCust.addresses?.find((a) => a.isDefault) || activeCust.addresses?.[0];
          if (def) setSelectedAddressId(def.id);
        }

        // 2. Load mobile checkout draft
        const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (savedDraft) {
          const draft: CheckoutDraft = JSON.parse(savedDraft);
          // Retain draft if less than 48 hours old
          if (!draft.lastUpdated || Date.now() - draft.lastUpdated < 48 * 60 * 60 * 1000) {
            setCheckoutDraft(draft);
            if (draft.selectedAddressId) {
              setSelectedAddressId(draft.selectedAddressId);
            }
          }
        }
      }
    } catch (e) {
      console.error("Failed to load customer profile or checkout draft:", e);
    }
  }, [normalizeCustomerAddresses]);

  // Fast recognition of registered customers by phone input (e.g. Defne Koçer)
  const recognizeCustomerByPhone = useCallback((phone: string): CustomerProfile | null => {
    const phone10 = get10DigitPhoneNumber(phone);
    if (phone10.length < 10) return null;

    let matched: CustomerProfile | null = null;

    // 1. Check pre-seeded VIP pool
    if (PRESEEDED_CUSTOMERS_MAP[phone10]) {
      matched = { ...PRESEEDED_CUSTOMERS_MAP[phone10] };
    }

    // 2. Check local database
    if (!matched && typeof window !== "undefined") {
      try {
        const dbRaw = localStorage.getItem(CUSTOMERS_DB_KEY);
        if (dbRaw) {
          const db: Record<string, CustomerProfile> = JSON.parse(dbRaw);
          if (db[phone10]) {
            matched = db[phone10];
          }
        }
      } catch (e) {
        console.error("Error checking customer DB in recognition:", e);
      }
    }

    // 3. Check historical seed orders
    if (!matched) {
      try {
        const allOrders = getInitialOrders();
        const matchedOrder = allOrders.find(
          (o) => get10DigitPhoneNumber(o.phone) === phone10
        );
        if (matchedOrder) {
          matched = {
            id: `cust-order-${phone10}`,
            phone: matchedOrder.phone,
            name: matchedOrder.customerName,
            email: matchedOrder.email,
            address: matchedOrder.address,
            city: matchedOrder.city,
            createdAt: matchedOrder.createdAt,
            addresses: [
              {
                id: `addr-seed-${phone10}`,
                title: "Kayıtlı Adres",
                address: matchedOrder.address,
                city: matchedOrder.city,
                recipientName: matchedOrder.customerName,
                phone: matchedOrder.phone,
                isDefault: true,
              },
            ],
            defaultAddressId: `addr-seed-${phone10}`,
          };
        }
      } catch (e) {
        console.error("Error matching order records in recognition:", e);
      }
    }

    if (matched) {
      const normalized = normalizeCustomerAddresses(matched);
      setCustomer(normalized);
      const defAddr = normalized.addresses.find((a) => a.isDefault) || normalized.addresses[0];
      if (defAddr) {
        setSelectedAddressId(defAddr.id);
      }
      persistCustomer(normalized);

      // Persist draft for mobile continuity
      saveCheckoutDraft({
        customerPhone: normalized.phone,
        customerName: normalized.name,
        customerEmail: normalized.email,
        selectedAddressId: defAddr?.id || null,
        selectedAddress: defAddr || null,
      });

      return normalized;
    }

    return null;
  }, [normalizeCustomerAddresses, persistCustomer, saveCheckoutDraft]);

  const sendOtp = async (
    phone: string
  ): Promise<{ success: boolean; message: string; debugCode?: string }> => {
    const cleaned = cleanPhoneNumber(phone);
    if (cleaned.length < 10) {
      return { success: false, message: "Lütfen geçerli bir telefon numarası giriniz." };
    }

    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    otpCache[cleaned] = generatedCode;

    // Simulate SMS gateway latency
    await new Promise((resolve) => setTimeout(resolve, 400));

    console.log(
      `[Gökalp Perde SMS Doğrulama] ${cleaned} numarası için tek kullanımlık kod: ${generatedCode} (Geliştirici test kodu: 123456)`
    );

    return {
      success: true,
      message: `Doğrulama kodu ${phone} numarasına SMS ile gönderildi.`,
      debugCode: generatedCode,
    };
  };

  const verifyOtp = async (
    phone: string,
    code: string
  ): Promise<{ success: boolean; message: string; customer?: CustomerProfile }> => {
    const cleaned = cleanPhoneNumber(phone);
    const validOtp = otpCache[cleaned];

    // Try calling the Next.js API route first for server synchronization
    try {
      const res = await fetch("/api/customer/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json();
      if (data.success && data.customer) {
        delete otpCache[cleaned];
        const normalized = normalizeCustomerAddresses(data.customer);
        setCustomer(normalized);
        const defAddr = normalized.addresses?.find((a) => a.isDefault) || normalized.addresses?.[0];
        if (defAddr) {
          setSelectedAddressId(defAddr.id);
        }
        persistCustomer(normalized);
        saveCheckoutDraft({
          customerPhone: normalized.phone,
          customerName: normalized.name,
          customerEmail: normalized.email,
          selectedAddressId: defAddr?.id || null,
          selectedAddress: defAddr || null,
        });
        return { success: true, message: data.message, customer: normalized };
      }
    } catch {
      // Fallback to client-side logic below if server fetch is not available
    }

    await new Promise((resolve) => setTimeout(resolve, 300));

    // Master test code "123456" or active OTP
    if (code === "123456" || (validOtp && code === validOtp)) {
      delete otpCache[cleaned];
      const phone10 = get10DigitPhoneNumber(phone);
      let existingProfile: CustomerProfile | null = null;

      // 1. Preseeded VIP customer pool (e.g. Defne Koçer)
      if (PRESEEDED_CUSTOMERS_MAP[phone10]) {
        existingProfile = { ...PRESEEDED_CUSTOMERS_MAP[phone10] };
      }

      // 2. Check local database
      if (!existingProfile && typeof window !== "undefined") {
        try {
          const dbRaw = localStorage.getItem(CUSTOMERS_DB_KEY);
          if (dbRaw) {
            const db: Record<string, CustomerProfile> = JSON.parse(dbRaw);
            if (db[phone10] || db[cleaned]) {
              existingProfile = db[phone10] || db[cleaned];
            }
          }
        } catch (e) {
          console.error("Error reading customers db", e);
        }
      }

      // 3. Search orders
      if (!existingProfile) {
        try {
          const allOrders = getInitialOrders();
          const matchedOrder = allOrders.find(
            (o) => get10DigitPhoneNumber(o.phone) === phone10
          );
          if (matchedOrder) {
            existingProfile = {
              phone: matchedOrder.phone,
              name: matchedOrder.customerName,
              email: matchedOrder.email,
              address: matchedOrder.address,
              city: matchedOrder.city,
              createdAt: matchedOrder.createdAt,
              addresses: [
                {
                  id: `addr-hist-${phone10}`,
                  title: "Kayıtlı Adres",
                  address: matchedOrder.address,
                  city: matchedOrder.city,
                  recipientName: matchedOrder.customerName,
                  phone: matchedOrder.phone,
                  isDefault: true,
                },
              ],
            };
          }
        } catch (e) {
          console.error("Error matching customer order records", e);
        }
      }

      const activeCustomer = normalizeCustomerAddresses(
        existingProfile || {
          phone,
          addresses: [],
          createdAt: new Date().toISOString(),
        }
      );

      setCustomer(activeCustomer);
      const defaultAddr =
        activeCustomer.addresses?.find((a) => a.isDefault) || activeCustomer.addresses?.[0];
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      }

      persistCustomer(activeCustomer);
      saveCheckoutDraft({
        customerPhone: activeCustomer.phone,
        customerName: activeCustomer.name,
        customerEmail: activeCustomer.email,
        selectedAddressId: defaultAddr?.id || null,
        selectedAddress: defaultAddr || null,
      });

      return { success: true, message: "Giriş başarılı!", customer: activeCustomer };
    }

    return {
      success: false,
      message: "Girdiğiniz SMS doğrulama kodu hatalı veya süresi dolmuş.",
    };
  };

  const logoutCustomer = () => {
    setCustomer(null);
    setSelectedAddressId(null);
    clearCheckoutDraft();
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(CUSTOMER_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Error logging out", e);
    }
  };

  const saveCustomerInfo = (info: Partial<CustomerProfile>) => {
    setCustomer((prev) => {
      const merged: CustomerProfile = {
        phone: info.phone || prev?.phone || "",
        name: info.name !== undefined ? info.name : prev?.name,
        email: info.email !== undefined ? info.email : prev?.email,
        address: info.address !== undefined ? info.address : prev?.address,
        city: info.city !== undefined ? info.city : prev?.city,
        createdAt: prev?.createdAt || new Date().toISOString(),
        addresses: info.addresses || prev?.addresses || [],
      };

      const normalized = normalizeCustomerAddresses(merged);
      persistCustomer(normalized);

      // Also sync to checkout draft
      saveCheckoutDraft({
        customerPhone: normalized.phone,
        customerName: normalized.name,
        customerEmail: normalized.email,
      });

      return normalized;
    });
  };

  // Addresses state derived from active customer profile
  const addresses: UserAddress[] = customer?.addresses || [];

  const selectedAddress: UserAddress | null =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.id === customer?.defaultAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null;

  const selectAddress = (id: string) => {
    const found = addresses.find((a) => a.id === id);
    if (found) {
      setSelectedAddressId(id);
      saveCheckoutDraft({
        selectedAddressId: id,
        selectedAddress: found,
      });
    }
  };

  const setDefaultAddress = (id: string) => {
    setCustomer((prev) => {
      if (!prev || !prev.addresses) return prev;
      const updatedAddresses = prev.addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }));

      const activeAddr = updatedAddresses.find((a) => a.id === id);
      const updatedCust: CustomerProfile = {
        ...prev,
        defaultAddressId: id,
        address: activeAddr?.address || prev.address,
        city: activeAddr?.city || prev.city,
        addresses: updatedAddresses,
      };

      persistCustomer(updatedCust);
      return updatedCust;
    });

    setSelectedAddressId(id);
    const targetAddr = addresses.find((a) => a.id === id);
    saveCheckoutDraft({
      selectedAddressId: id,
      selectedAddress: targetAddr || null,
    });

    // Sync with API in background
    if (customer?.phone) {
      fetch(`/api/customer/addresses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: customer.phone, isDefault: true }),
      }).catch(() => {});
    }
  };

  const addAddress = (addrInput: Omit<UserAddress, "id">): UserAddress => {
    const newAddressId = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const shouldBeDefault = Boolean(addrInput.isDefault || addresses.length === 0);

    const newAddress: UserAddress = {
      ...addrInput,
      id: newAddressId,
      isDefault: shouldBeDefault,
      recipientName: addrInput.recipientName || customer?.name || "",
      phone: addrInput.phone || customer?.phone || "",
      createdAt: new Date().toISOString(),
    };

    setCustomer((prev) => {
      if (!prev) {
        // If guest adds an address
        const guestCust: CustomerProfile = {
          phone: newAddress.phone || "",
          name: newAddress.recipientName || "",
          address: newAddress.address,
          city: newAddress.city,
          addresses: [newAddress],
          defaultAddressId: newAddress.id,
          createdAt: new Date().toISOString(),
        };
        persistCustomer(guestCust);
        return guestCust;
      }

      let existing = prev.addresses ? [...prev.addresses] : [];
      if (shouldBeDefault) {
        existing = existing.map((a) => ({ ...a, isDefault: false }));
      }

      const updatedAddresses = [...existing, newAddress];
      const updatedCust: CustomerProfile = {
        ...prev,
        address: shouldBeDefault ? newAddress.address : prev.address,
        city: shouldBeDefault ? newAddress.city : prev.city,
        defaultAddressId: shouldBeDefault ? newAddress.id : prev.defaultAddressId,
        addresses: updatedAddresses,
      };

      persistCustomer(updatedCust);
      return updatedCust;
    });

    setSelectedAddressId(newAddress.id);
    saveCheckoutDraft({
      selectedAddressId: newAddress.id,
      selectedAddress: newAddress,
    });

    // Sync with API in background
    if (customer?.phone || newAddress.phone) {
      fetch("/api/customer/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: customer?.phone || newAddress.phone,
          address: newAddress,
        }),
      }).catch(() => {});
    }

    return newAddress;
  };

  const updateAddress = (id: string, partial: Partial<UserAddress>) => {
    setCustomer((prev) => {
      if (!prev || !prev.addresses) return prev;
      const updatedAddresses = prev.addresses.map((a) => {
        if (a.id === id) {
          return { ...a, ...partial };
        }
        if (partial.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      });

      const activeAddr = updatedAddresses.find((a) => a.id === id);
      const updatedCust: CustomerProfile = {
        ...prev,
        address: activeAddr?.isDefault ? activeAddr.address : prev.address,
        city: activeAddr?.isDefault ? activeAddr.city : prev.city,
        defaultAddressId: partial.isDefault ? id : prev.defaultAddressId,
        addresses: updatedAddresses,
      };

      persistCustomer(updatedCust);
      return updatedCust;
    });

    if (selectedAddressId === id && partial) {
      saveCheckoutDraft({
        selectedAddress: { ...(selectedAddress || {}), ...partial } as UserAddress,
      });
    }

    // Sync with API in background
    if (customer?.phone) {
      fetch(`/api/customer/addresses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: customer.phone, ...partial }),
      }).catch(() => {});
    }
  };

  const deleteAddress = (id: string) => {
    let nextSelectedId: string | null = null;

    setCustomer((prev) => {
      if (!prev || !prev.addresses) return prev;
      const remaining = prev.addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0].isDefault = true;
      }

      nextSelectedId = remaining[0]?.id || null;

      const updatedCust: CustomerProfile = {
        ...prev,
        defaultAddressId: remaining[0]?.id || undefined,
        address: remaining[0]?.address || "",
        city: remaining[0]?.city || "",
        addresses: remaining,
      };

      persistCustomer(updatedCust);
      return updatedCust;
    });

    if (selectedAddressId === id) {
      setSelectedAddressId(nextSelectedId);
      const remainingAddr = addresses.find((a) => a.id === nextSelectedId) || null;
      saveCheckoutDraft({
        selectedAddressId: nextSelectedId,
        selectedAddress: remainingAddr,
      });
    }

    // Sync with API in background
    if (customer?.phone) {
      fetch(`/api/customer/addresses/${id}?phone=${encodeURIComponent(customer.phone)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        customer,
        isCustomerLoggedIn: !!customer,
        isAuthModalOpen,
        setIsAuthModalOpen,
        sendOtp,
        verifyOtp,
        logoutCustomer,
        logout: logoutCustomer,
        saveCustomerInfo,
        updateProfile: saveCustomerInfo,
        addresses,
        selectedAddress,
        selectedAddressId,
        selectAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        recognizeCustomerByPhone,
        checkoutDraft,
        saveCheckoutDraft,
        clearCheckoutDraft,
        restoreCheckoutDraft,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error("useCustomer must be used within a CustomerProvider");
  }
  return context;
}

export const useCustomerAuth = useCustomer;
export default CustomerContext;
