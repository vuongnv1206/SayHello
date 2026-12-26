const hosts = ['couple', 'families', 'groom', 'bride'];
const regions = ['north', 'central', 'south'];

export function readWording(input) {
  const host = hosts.includes(input?.host) ? input.host : '';
  const region = regions.includes(input?.region) ? input.region : '';
  return host || region ? { host, region } : undefined;
}

export function invitationCopy(input, voice) {
  const wording = readWording(input);
  if (!wording) return null;
  const formal = voice === 'trang-trong';
  const guest = formal ? 'quý khách' : 'bạn';
  const couple = formal ? 'Chúng tôi' : 'Chúng mình';
  const subject = { families: 'Hai gia đình', groom: 'Gia đình nhà trai', bride: 'Gia đình nhà gái', couple }[wording.host];
  const greeting = subject ? subject + (formal ? ' trân trọng kính mời' : ' thân mời') : 'Trân trọng kính mời';
  const us = subject?.toLocaleLowerCase('vi') || (formal ? 'chúng tôi' : 'chúng mình');
  const ending = {
    north: 'đến dự lễ thành hôn và chung vui cùng gia đình.',
    central: 'đến chung vui trong ngày hai họ kết tình thông gia.',
    south: 'đến dự tiệc cưới và cùng nâng ly mừng ngày vui.',
  }[wording.region] || 'đến chung vui trong ngày cưới.';
  return {
    greeting, guest, ending,
    rsvpLead: formal ? 'Kính mong quý khách xác nhận tham dự để ' + us + ' được đón tiếp chu đáo.'
      : 'Bạn cho ' + us + ' biết có thể đến chung vui nhé!',
    thanksCustom: 'Cảm ơn ' + guest + ' đã dành thời gian chung vui cùng ' + us + '.',
  };
}
