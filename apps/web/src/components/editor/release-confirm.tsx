import { AlertDialog } from "radix-ui";
import { ghost, primary } from "@/components/ui/couple-styles";
import type { InviteDraftSnapshot } from "./draft-history";

export type ReleaseFields = Pick<InviteDraftSnapshot,"groom"|"bride"|"groomFull"|"brideFull"|"theme"|"main"|"events"|"accounts"|"shareTextOnly"> &
  { published:boolean; accepting:boolean; guestbook:boolean };

export function importantChanges(before:ReleaseFields | null, after:ReleaseFields) {
  if (!before || (!before.published && !after.published)) return [];
  const changes:string[] = [];
  if (before.published !== after.published) changes.push(after.published?"Mở lại đường dẫn công khai":"Ngừng hiển thị thiệp cho khách");
  if (before.theme !== after.theme) changes.push("Mẫu thiệp");
  if (["groom","bride","groomFull","brideFull"].some(key=>{
    const field = key as "groom"|"bride"|"groomFull"|"brideFull";
    return before[field]?.trim() !== after[field]?.trim();
  })) changes.push("Tên hai bạn");
  if (after.theme !== "tin-hy" && before.main !== after.main) changes.push("Buổi lễ chính");
  if (before.events.length !== after.events.length) changes.push("Số buổi lễ");
  else after.events.forEach((event,i)=>{
    const old = before.events[i];
    if (event.date !== old.date) {
      const format = (date:string) => date ? date.slice(0,10).split("-").reverse().join("/")+" "+date.slice(11,16) : "Chưa đặt";
      changes.push("Buổi "+(i+1)+" · "+format(old.date)+" → "+format(event.date));
    }
    if (after.theme !== "tin-hy" && (old.venue !== event.venue || old.address !== event.address || old.mapLink !== event.mapLink)) {
      changes.push("Địa điểm hoặc chỉ đường buổi "+(i+1));
    }
  });
  const bank = (s:ReleaseFields) => JSON.stringify(s.accounts.slice(0,s.accounts[0]?.shared?1:2)
    .map(a=>[!!a.shared,a.bankCode,a.number,a.name]));
  if (after.theme !== "tin-hy" && bank(before)!==bank(after)) changes.push("Tài khoản mừng cưới");
  if (before.accepting !== after.accepting) changes.push(after.accepting?"Mở xác nhận tham dự":"Dừng nhận xác nhận tham dự");
  if (!!before.shareTextOnly !== !!after.shareTextOnly) changes.push(after.shareTextOnly?"Dùng bản chữ khi chia sẻ đường dẫn":"Hiện lại ảnh cưới khi chia sẻ đường dẫn");
  if (before.guestbook !== after.guestbook) changes.push(after.guestbook?"Hiện sổ lưu bút công khai":"Ẩn sổ lưu bút");
  return changes;
}

export function ReleaseConfirm({changes,published,onCancel,onSave}:{
  changes:string[]; published:boolean; onCancel:()=>void; onSave:()=>void;
}) {
  return <AlertDialog.Root open onOpenChange={open=>{if(!open)onCancel();}}>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="fixed inset-0 z-[160] bg-black/45"/>
      <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[161] max-h-[90dvh] w-[min(92vw,430px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--studio-chrome-solid,var(--background))] p-5 text-ink shadow-xl">
        <AlertDialog.Title className="text-lg font-semibold">{published?"Cập nhật thiệp gửi khách?":"Chuyển thiệp sang riêng tư?"}</AlertDialog.Title>
        <AlertDialog.Description className="mt-2 text-base">
          {published?"Khách mở đường dẫn cũ sẽ thấy thay đổi ngay sau khi lưu.":"Khách sẽ không mở được thiệp qua đường dẫn và mã QR hiện tại."}
        </AlertDialog.Description>
        <ul className="my-4 list-disc space-y-1 pl-5 text-base">{changes.map(change=><li key={change}>{change}</li>)}</ul>
        <div className="flex flex-wrap justify-end gap-2">
          <AlertDialog.Cancel className={ghost}>Quay lại sửa</AlertDialog.Cancel>
          <AlertDialog.Action className={primary} onClick={onSave}>{published?"Cập nhật thiệp":"Chuyển sang riêng tư"}</AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>;
}
