// BINs for the Studio bank catalogue, checked against https://api.vietqr.io/v2/banks
const banks = new Map(Object.entries({
  "970415":"ICB", "970436":"VCB", "970418":"BIDV", "970405":"VBA", "970448":"OCB",
  "970422":"MB", "970407":"TCB", "970416":"ACB", "970432":"VPB", "970423":"TPB",
  "970403":"STB", "970437":"HDB", "970441":"VIB", "970443":"SHB", "970426":"MSB",
}));

function fields(data: string) {
  const result = new Map<string,string>();
  for (let i=0; i<data.length;) {
    const tag = data.slice(i,i+2);
    const size = Number(data.slice(i+2,i+4));
    if (!/^\d{4}$/.test(data.slice(i,i+4)) || result.has(tag) || size < 1 || i+4+size > data.length) return null;
    result.set(tag,data.slice(i+4,i+4+size));
    i += 4+size;
  }
  return result;
}

// EMV CRC-16/CCITT-FALSE covers the tag and length of field 63.
function checksum(data: string) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(data)) {
    crc ^= byte << 8;
    for (let i=0; i<8; i++) crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return crc.toString(16).padStart(4,"0").toUpperCase();
}

export function readAccount(data: string) {
  if (data.length > 2048 || !/6304[A-F0-9]{4}$/.test(data) || checksum(data.slice(0,-4)) !== data.slice(-4)) return null;
  const root = fields(data);
  if (root?.get("00") !== "01" || root.get("53") !== "704" || root.get("58") !== "VN") return null;
  const merchant = fields(root.get("38") || "");
  if (merchant?.get("00") !== "A000000727" || merchant.get("02") !== "QRIBFTTA") return null;
  const account = fields(merchant.get("01") || "");
  const bankCode = banks.get(account?.get("00") || "");
  const number = account?.get("01") || "";
  return bankCode && /^\d{6,20}$/.test(number) ? {bankCode,number} : null;
}
