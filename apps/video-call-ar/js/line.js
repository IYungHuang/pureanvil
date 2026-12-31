/**
 * Optional LINE LIFF shell: share-target-picker invites, Flex invite card, LINE nickname/avatar.
 * Falls back silently to plain web mode when LIFF_ID is empty or the SDK is unavailable.
 */
export const LIFF_ID = ''; // ← 貼上 LINE Developers 的 LIFF ID，例如 '2001234567-AbCdEfGh'

const SDK = 'https://static.line-scdn.net/liff/edge/2/sdk.js';

export const line = {
  ready: false,
  inClient: false,
  profile: null,

  async init() {
    if (!LIFF_ID) return false;
    try {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = SDK; s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
      await window.liff.init({ liffId: LIFF_ID, withLoginOnExternalBrowser: false });
      this.ready = true;
      this.inClient = window.liff.isInClient();
      if (window.liff.isLoggedIn()) {
        try { this.profile = await window.liff.getProfile(); } catch {}
      }
      return true;
    } catch (e) {
      console.warn('LIFF init skipped:', e);
      return false;
    }
  },

  get canShare() {
    return this.ready && window.liff.isApiAvailable?.('shareTargetPicker');
  },

  inviteUrl(code) {
    return LIFF_ID ? `https://liff.line.me/${LIFF_ID}?room=${code}` : `${location.origin}${location.pathname}?room=${code}`;
  },

  async invite(code) {
    const name = this.profile?.displayName || '家人';
    const url = this.inviteUrl(code);
    const msg = {
      type: 'flex',
      altText: `💞 ${name} 邀請你 AR 視訊！房號 ${code}`,
      contents: {
        type: 'bubble',
        hero: {
          type: 'box', layout: 'vertical', paddingAll: '22px', backgroundColor: '#FF5C8A',
          contents: [
            { type: 'text', text: '💞 AR 視訊邀請', color: '#FFFFFF', size: 'xl', weight: 'bold' },
            { type: 'text', text: `${name} 想跟你視訊，一起戴特效玩遊戲！`, color: '#FFFFFF', size: 'sm', wrap: true, margin: 'md' },
          ],
        },
        body: {
          type: 'box', layout: 'vertical', spacing: 'sm',
          contents: [
            { type: 'text', text: `房號 ${code}`, size: 'xxl', weight: 'bold', align: 'center', color: '#2B1E2F' },
            { type: 'text', text: '😮 張嘴接愛心・✊ 手勢猜拳・🐱 貓耳特效', size: 'xs', color: '#8A7A84', align: 'center', wrap: true },
          ],
        },
        footer: {
          type: 'box', layout: 'vertical',
          contents: [{ type: 'button', style: 'primary', color: '#FF5C8A', action: { type: 'uri', label: '📞 加入通話', uri: url } }],
        },
      },
    };
    const r = await window.liff.shareTargetPicker([msg], { isMultiple: true });
    return Boolean(r);
  },
};
