"use client";

import { createContext, useContext } from "react";

const AccountUiContext = createContext(false);

/** Marks the part of the tree where Clerk is available. */
export function AccountUi({ children }: { children: React.ReactNode }) {
  return <AccountUiContext.Provider value>{children}</AccountUiContext.Provider>;
}

/** Clerk components crash without their provider; check this before rendering any. */
export const useHasAccountUi = () => useContext(AccountUiContext);
