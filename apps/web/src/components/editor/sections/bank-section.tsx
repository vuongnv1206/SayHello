"use client";

import { card, field, label, subCard } from "@/components/ui/couple-styles";
import { SectionHeader } from "@/components/ui/form-controls";
import { WHO, type AccountForm } from "../types";

export function BankSection({
  accounts,
  banks,
  filledAccounts,
  onPatchAccount,
}: {
  accounts: AccountForm[];
  banks: [string, string][];
  filledAccounts: number;
  onPatchAccount: (i: number, patch: Partial<AccountForm>) => void;
}) {
  return (
    <section className={card} aria-labelledby="h-mung">
      <details open className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <SectionHeader step="04" id="h-mung" title="Mừng cưới" note="Không bắt buộc. Điền tài khoản nào thì thiệp hiện mã QR chuyển khoản của tài khoản đó." />
          <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
            {filledAccounts > 0 ? `Đã điền ${filledAccounts} TK` : "Tuỳ chọn"}
          </span>
        </summary>
        <div className="flex flex-col gap-4">
          {WHO.map((who, i) => (
            <div key={who} className={subCard}>
              <p className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-accent">Tài khoản {who.toLowerCase()}</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`b${i}`} className={label}>Ngân hàng của {who.toLowerCase()}</label>
                  <div className="relative">
                    <select id={`b${i}`} value={accounts[i].bankCode} onChange={(e) => onPatchAccount(i, { bankCode: e.target.value })} className={`${field} appearance-none pr-10`}>
                      <option value="">Không dùng</option>
                      {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                    <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted">
                      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor={`n${i}`} className={label}>Số tài khoản</label>
                  <input id={`n${i}`} inputMode="numeric" pattern="[0-9]{6,20}" maxLength={20} value={accounts[i].number} onChange={(e) => onPatchAccount(i, { number: e.target.value.replace(/\D/g, "") })} required={!!accounts[i].bankCode} placeholder="0123456789" className={field} />
                </div>
                <div>
                  <label htmlFor={`o${i}`} className={label}>Tên chủ tài khoản</label>
                  <input id={`o${i}`} maxLength={40} value={accounts[i].name} onChange={(e) => onPatchAccount(i, { name: e.target.value })} required={!!accounts[i].bankCode} placeholder="DOAN NHAT MINH" className={field} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
