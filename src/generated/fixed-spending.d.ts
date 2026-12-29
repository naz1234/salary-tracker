import type { ReactElement } from "react";

export function FixedPaymentSummary(props: {
  total: number;
  paid: number;
  due: number;
  paidCount: number;
  dueCount: number;
  filter: string;
  onFilter: (value: string) => void;
  disabled: boolean;
  formatMoney: (value: number) => string;
}): ReactElement;

export function FixedBillMenu(props: {
  name: string;
  paid: boolean;
  recurring: boolean;
  busy: boolean;
  onPaid: () => void;
  onRemove: (trigger: HTMLButtonElement | null) => void;
}): ReactElement;
