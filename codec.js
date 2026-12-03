// แปลงข้อความการ์ด <-> โค้ดสั้น ๆ ที่ต่อท้ายลิงก์ (#...) ไม่ต้องใช้ backend
window.CardCodec = (() => {
  const FIELDS = { t: 'to', g: 'gift', m: 'msg', f: 'from' };
  const LIMIT = { to: 60, gift: 80, msg: 600, from: 60 };

  const encode = card => {
    const short = {};
    for (const k in FIELDS) short[k] = (card[FIELDS[k]] || '').slice(0, LIMIT[FIELDS[k]]);
    const bytes = new TextEncoder().encode(JSON.stringify(short));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const decode = code => {
    try {
      let s = code.replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      const bin = atob(s);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      const short = JSON.parse(new TextDecoder().decode(bytes));
      const card = {};
      for (const k in FIELDS) {
        const v = short[k];
        card[FIELDS[k]] = typeof v === 'string' ? v.slice(0, LIMIT[FIELDS[k]]) : '';
      }
      return card;
    } catch (e) {
      return null;
    }
  };

  const SAMPLE = {
    to: 'ถึง พี่มายด์',
    gift: 'ของขวัญ: แก้วกาแฟเซรามิกทำมือ',
    msg: 'ขอบคุณมากนะสำหรับของขวัญ ได้รับแล้วดีใจสุด ๆ เลย\nจะใช้ทุกเช้าแล้วนึกถึงพี่ทุกครั้งที่ชงกาแฟ',
    from: 'รักและขอบคุณ, ต้นข้าว'
  };

  return { encode, decode, LIMIT, SAMPLE };
})();
