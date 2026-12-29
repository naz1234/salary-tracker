import { useRef } from "react";
import { ArchiveX, CheckCircle2, CircleAlert, EllipsisVertical, ListFilter, Trash2, Wallet } from "lucide-react";
import {
  SegmentedMeter,
  SegmentedMeterTrack,
  SegmentedMeterTooltip,
  SegmentedMeterLegend,
} from "./.beui/components/charts/segmented-meter";
import {
  AnimatedDropdown,
  AnimatedDropdownContent,
  AnimatedDropdownItem,
  AnimatedDropdownSeparator,
  AnimatedDropdownTrigger,
} from "./.beui/components/premium/animated-dropdown";

const shareLabel = (share) => {
  if (share > 0 && share < 0.01) return "<1%";
  if (share < 1 && share > 0.99) return ">99%";
  return Math.round(share * 100) + "%";
};

export function FixedPaymentSummary({
  total, paid, due, paidCount, dueCount, filter, onFilter, disabled, formatMoney,
}) {
  // Amounts stay in the tracker's original currency. Count-based ratios would
  // misrepresent a month where a single large commitment is still unpaid.
  const segments = [
    { id: "paid", label: "Paid (" + paidCount + ")", color: "bg-emerald-500 dark:bg-emerald-300", value: paid },
    { id: "due", label: "Due (" + dueCount + ")", color: "bg-orange-400 dark:bg-orange-300", value: due },
  ];
  const comparable = total > 0 && paid >= 0 && due >= 0;
  const select = id => { if (!disabled) onFilter(id); };
  return (
    <section aria-label="Fixed spending summary" data-empty={paid === 0 ? "paid" : due === 0 ? "due" : undefined}
      className="pika-card pika-cycle-card fixed-payments rounded-[1.5rem] p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-bold text-muted-foreground">
          <Wallet aria-hidden="true" className="size-[18px] shrink-0 text-primary" />
          Total fixed spending
        </h2>
        <button type="button" disabled={disabled}
          aria-pressed={filter === "all"}
          className="fixed-all relative inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-bold text-foreground transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
          onClick={() => onFilter("all")}>
          <ListFilter className="size-3.5" aria-hidden="true" /> All ({paidCount + dueCount})
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <strong className="fixed-cycle-amount text-[1.65rem] font-black leading-tight tracking-tight tabular-nums text-foreground">
          {formatMoney(total)}
        </strong>
        {comparable && <span className="text-[13px] font-bold tabular-nums text-primary">
          {shareLabel(paid / total)} paid
        </span>}
      </div>
      <fieldset disabled={disabled} className="min-w-0" aria-label="Filter bills by payment status">
        <SegmentedMeter
          segments={segments}
          max={comparable ? total : 0}
          formatValue={formatMoney}
          label="Paid and due amounts"
          selectedId={filter === "all" ? null : filter}
          onSelect={disabled ? undefined : select}
          className="fixed-payment-meter"
        >
          {comparable && <SegmentedMeterTrack className="fixed-payment-track mt-4">
            <SegmentedMeterTooltip edgeInset={26} className="fixed-payment-tip rounded-xl bg-popover px-3 py-2 text-xs font-bold text-popover-foreground shadow-md">
              {segment => <span>{segment.id === "paid" ? "Paid" : "Due"} · {shareLabel(segment.share)}</span>}
            </SegmentedMeterTooltip>
          </SegmentedMeterTrack>}
          <SegmentedMeterLegend className="fixed-payment-legend" />
        </SegmentedMeter>
      </fieldset>
    </section>
  );
}

export function FixedBillMenu({ name, paid, recurring, busy, onPaid, onRemove }) {
  // The confirmation dialog is outside the dropdown. Keep the invoking
  // button so canceling it can restore focus after the menu has unmounted.
  const trigger = useRef(null);
  const rememberTrigger = event => { trigger.current = event.currentTarget; };
  return (
    <AnimatedDropdown>
      <AnimatedDropdownTrigger
        aria-label={"More options for " + name}
        onPointerDown={rememberTrigger}
        onKeyDown={rememberTrigger}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors data-[state=open]:bg-muted data-[state=open]:text-foreground">
        <EllipsisVertical className="size-4" aria-hidden="true" />
      </AnimatedDropdownTrigger>
      <AnimatedDropdownContent
        align="end"
        sideOffset={5}
        className="fixed-bill-menu rounded-2xl border-border bg-popover p-1.5 shadow-xl">
        <AnimatedDropdownItem onSelect={onPaid} disabled={busy} className="min-h-11 cursor-pointer gap-2.5 font-semibold">
          {paid ? <CircleAlert aria-hidden="true" className="size-[17px] text-orange-500" />
            : <CheckCircle2 aria-hidden="true" className="size-[17px] text-primary" />}
          {paid ? "Mark as Due" : "Mark as Paid"}
        </AnimatedDropdownItem>
        <AnimatedDropdownSeparator className="mx-1 my-0.5 opacity-70" />
        <AnimatedDropdownItem onSelect={() => onRemove(trigger.current)} destructive disabled={busy} className="min-h-11 cursor-pointer gap-2.5 font-semibold">
          {recurring ? <ArchiveX aria-hidden="true" className="size-[17px]" />
            : <Trash2 aria-hidden="true" className="size-[17px]" />}
          {recurring ? "Remove This Cycle" : "Delete"}
        </AnimatedDropdownItem>
      </AnimatedDropdownContent>
    </AnimatedDropdown>
  );
}
