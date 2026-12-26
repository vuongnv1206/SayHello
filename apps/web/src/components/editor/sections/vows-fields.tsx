import {card,field,label,ghost} from "@/components/ui/couple-styles";

type Memory = {photo?:number; date:string; title:string; text:string};
export type VowsCopy = {story:Memory[]; dressCode:string; dressColors:string[]; privateNote:string; program?:string; tips?:string; deadline?:string; contacts?:string; paperInvite?:boolean; stays?:string; travel?:string};
export const blankVows:VowsCopy = {story:[],dressCode:"",dressColors:[],privateNote:""};

const editorialNames = new Map([
  ["everafter", "eCard Demo"],
  ["ecardgarden", "eCard Botanical"],
  ["alwaysus", "Always Us"],
  ["omniweb", "OMNIWEB Japanese"],
  ["kappan", "Kappan"],
  ["a-good-day", "A Good Day"],
  ["papercloud", "Papercloud"],
  ["herbier", "Herbier"],
  ["chi-hong", "Chỉ Hồng Se Duyên"],
  ["moc-ban", "Mộc Bản Trao Duyên"],
  ["sao-roi", "Sao Rơi Đúng Hẹn"],
  ["trang-non", "Trăng Non Hẹn Rằm"],
  ["but-nghien", "Bút Nghiên Thảo Ước"],
  ["gam-son", "Gấm Son Thêu Hỷ"],
  ["vows", "VOWS"], ["hiyori-a", "Hiyori A"], ["lanna", "Lanna"], ["jardim", "Jardim"], ["korean", "Korean"], ["hiyori-b", "Hiyori B"], ["exhibit", "Exhibit"],
  ["botanical-pressed-wildflower", "Hoa Đồng Nội"], ["wild-stems", "Wild Stems"], ["heritage", "Heritage"], ["stitch", "Stitch"], ["starlit", "Đêm Sao"], ["hiyori-winter", "Mùa Đông"], ["xitie-chinese", "Song Hỷ"],
]);
export const hasEditorialFields = (theme: string) => editorialNames.has(theme);

export function VowsFields({value,onChange,theme}:{theme:string;value:VowsCopy;onChange:(v:VowsCopy)=>void}){
  const botanical = ["botanical-pressed-wildflower", "wild-stems"].includes(theme);
  const exhibit = theme === "exhibit";
  const set=(fields:Partial<VowsCopy>)=>onChange({...value,...fields});
  const memory=(i:number,patch:Partial<Memory>)=>set({story:value.story.map((row,j)=>i===j?{...row,...patch}:row)});
  return <section className={card} aria-labelledby="vows-heading">
    <h2 id="vows-heading" className="text-xl font-semibold">Những trang riêng của {editorialNames.get(theme)}</h2>
    <p className="mt-2 text-sm text-ink-muted">Bạn có thể để trống. Thiệp chỉ hiện những mục đã điền.</p>
    {botanical&&<>
      <label className={label+" mt-5 block"}>Nơi lưu trú, mỗi dòng một nơi (tối đa 12 dòng)
        <textarea className={field} rows={3} placeholder="Tên nơi ở | Địa chỉ hoặc ghi chú | Liên kết https:// (nếu có)" value={value.stays||""} onChange={e=>set({stays:e.target.value})}/>
      </label>
      <label className={label+" mt-5 block"}>Hướng dẫn đi lại, mỗi dòng một mục (tối đa 12 dòng)
        <textarea className={field} rows={3} placeholder="Xe đưa đón | Xe khởi hành lúc 16 giờ" value={value.travel||""} onChange={e=>set({travel:e.target.value})}/>
      </label>
    </>}
    {!botanical&&<>
      <label className={label+" mt-5 block"}>Sau giờ lễ chính, mỗi dòng một hoạt động (tối đa 12 dòng)
        <textarea className={field} rows={4} placeholder="18:30 | Khai tiệc | Dùng bữa tại sảnh" value={value.program||""} onChange={e=>set({program:e.target.value})}/>
      </label>
      <label className={label+" mt-5 block"}>Lưu ý cho khách, mỗi dòng một mục (tối đa 12 dòng)
        <textarea className={field} rows={3} placeholder="Gửi xe | Lối vào bên phải sảnh" value={value.tips||""} onChange={e=>set({tips:e.target.value})}/>
      </label>
      <label className={label+" mt-5 block"}>Lời nhắc hạn hồi âm
        <input className={field} maxLength={150} value={value.deadline||""} onChange={e=>set({deadline:e.target.value})}/>
      </label>
    </>}
    {(theme==="vows"||exhibit||theme==="stitch"||theme==="starlit"||theme==="korean")&&<>
      <label className="mt-4 flex items-center gap-2">
        <input type="checkbox" checked={!!value.paperInvite} onChange={e=>set({paperInvite:e.target.checked})}/>
        Hỏi khách có muốn nhận thiệp giấy khi hồi âm
      </label>
      <label className={label+" mt-5 block"}>Liên hệ cuối thiệp, mỗi dòng một tên và số điện thoại hoặc trang cá nhân
        <textarea className={field} rows={2} placeholder="Cô dâu | 09…" value={value.contacts||""} onChange={e=>set({contacts:e.target.value})}/>
      </label>
      <p className="text-sm text-ink-muted">Chỉ nhập thông tin bạn đồng ý chia sẻ với mọi người có liên kết. Hỗ trợ số điện thoại, Facebook, Instagram và Zalo.</p>
    </>}
    <h3 className="mt-5 font-medium">Chuyện chúng mình</h3>
    {value.story.map((row,i)=><fieldset className="mt-3 grid gap-3 border-t border-line pt-3" key={i}>
      <legend>Mốc {i+1}</legend>
      <label className={label}>Năm hoặc năm và tháng
        <input className={field} placeholder="2024.09" maxLength={7} value={row.date} onChange={e=>memory(i,{date:e.target.value})}/>
      </label>
      <label className={label}>Tiêu đề
        <input className={field} maxLength={64} value={row.title} onChange={e=>memory(i,{title:e.target.value})}/>
      </label>
      {theme==="vows"&&<label className={label}>Chuyển ảnh số mấy từ album vào mốc này? (tùy chọn)
        <input className={field} type="number" min={1} step={1} placeholder="Ví dụ 2 là ảnh thứ hai" value={row.photo??""} onChange={e=>memory(i,{photo:e.target.value?Number(e.target.value):undefined})}/>
      </label>}
      <label className={label}>Kỷ niệm
        <textarea className={field} rows={3} maxLength={300} value={row.text} onChange={e=>memory(i,{text:e.target.value})}/>
      </label>
      <button type="button" className={ghost} onClick={()=>set({story:value.story.filter((_,j)=>j!==i)})}>Bỏ mốc {i+1}</button>
    </fieldset>)}
    {value.story.length<6&&<button type="button" className={ghost} onClick={()=>set({story:[...value.story,{date:"",title:"",text:""}]})}>Thêm kỷ niệm</button>}
    {!exhibit&&!botanical&&<><label className={label+" mt-6 block"}>Gợi ý trang phục
      <input className={field} maxLength={200} value={value.dressCode} onChange={e=>set({dressCode:e.target.value})}/>
    </label>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      {value.dressColors.map((hex,i)=><label key={i}>Màu {i+1}
        <input className="block h-11 w-16" type="color" value={hex} onChange={e=>set({dressColors:value.dressColors.map((v,j)=>j===i?e.target.value:v)})}/>
      </label>)}
      {value.dressColors.length<4&&<button type="button" className={ghost} onClick={()=>set({dressColors:[...value.dressColors,["#8a9a7b","#f0e9dc","#c8b89a","#5f6b52"][value.dressColors.length]]})}>Thêm màu</button>}
      {value.dressColors.length>0&&<button type="button" className={ghost} onClick={()=>set({dressColors:value.dressColors.slice(0,-1)})}>Bỏ màu cuối</button>}
    </div></>}
    {!botanical&&<><label className={label+" mt-6 block"}>{theme==="starlit"?"Lời nhắn dưới lớp tinh vân":theme==="stitch"?"Lời nhắn dưới miếng vải":theme==="heritage"||theme==="hiyori-b"?"Lời mời mở đầu":"Lời nhắn dưới lớp giấy"}
      <textarea className={field} maxLength={400} rows={3} value={value.privateNote} onChange={e=>set({privateNote:e.target.value})}/>
    </label>
    <p className="text-sm text-ink-muted">Mọi người có liên kết thiệp đều đọc được lời nhắn này.</p></>}
  </section>;
}
