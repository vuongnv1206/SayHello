const hosts = ['couple', 'families', 'groom', 'bride'];
const regions = ['north', 'central', 'south'];

export function readWording(input) {
  const host = hosts.includes(input?.host) ? input.host : '';
  const region = regions.includes(input?.region) ? input.region : '';
  return host || region ? { host, region } : undefined;
}

// Colour-only variants inherit the theme's speaker. A case can specify its own host.
export function defaultHost(theme, variant) {
  if (hosts.includes(variant?.host)) return variant.host;
  if (hosts.includes(theme.host)) return theme.host;
  return theme.voice === 'trang-trong' ? 'families' : 'couple';
}

export function invitationSubject(host, formal) {
  if (!hosts.includes(host)) return undefined;
  const couple = formal ? 'Chúng tôi' : 'Chúng mình';
  return { families: 'Hai gia đình', groom: 'Gia đình nhà trai', bride: 'Gia đình nhà gái', couple }[host];
}

export function invitationCopy(input, voice, fallbackHost) {
  const wording = readWording(input);
  if (!wording) return null;
  const formal = voice === 'trang-trong';
  const guest = formal ? 'quý khách' : 'bạn';
  const subject = invitationSubject(wording.host || fallbackHost, formal);
  const greeting = subject ? subject + (formal ? ' trân trọng kính mời' : ' thân mời') : 'Trân trọng kính mời';
  const us = subject?.toLocaleLowerCase('vi') || (formal ? 'chúng tôi' : 'chúng mình');
  const ending = {
    north: 'đến dự lễ thành hôn và chung vui cùng gia đình.',
    central: 'đến chung vui trong ngày hai họ kết tình thông gia.',
    south: 'đến dự tiệc cưới và cùng nâng ly mừng ngày vui.',
  }[wording.region] || 'đến chung vui trong ngày cưới.';
  return {
    greeting, guest, ending,
    giftLead: formal ? 'Sự hiện diện của quý khách là món quà quý nhất.' : 'Có bạn đến chung vui là món quà quý nhất.',
    rsvpLead: formal ? 'Kính mong quý khách xác nhận tham dự để ' + us + ' được đón tiếp chu đáo.'
      : 'Bạn cho ' + us + ' biết có thể đến chung vui nhé!',
    thanksCustom: 'Cảm ơn ' + guest + ' đã dành thời gian chung vui cùng ' + us + '.',
  };
}
