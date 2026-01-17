// ═══════════════════════════════════════════════════════════════════════════
// ShowerMate 配置文件
// 所有文案、音景、反馈选项都在这里
// 改文案只改这个文件
// ═══════════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────────────
// 🎧 音景配置
// ─────────────────────────────────────────────────────────────────────────────

export const soundscapes = {
  warm_water: {
    id: 'warm_water',
    name: '温温的水声',
    file: '/audio/warm-water.mp3',
    volume: 0.15,
    energy: ['critical', 'low'],
    timeRange: [20, 6], // 晚8点到早6点
  },
  soft_piano: {
    id: 'soft_piano',
    name: '软软的旋律',
    file: '/audio/soft-piano.mp3',
    volume: 0.12,
    energy: ['medium', 'good'],
    timeRange: [6, 20],
  },
  rain_soft: {
    id: 'rain_soft',
    name: '小雨的声音',
    file: '/audio/rain-soft.mp3',
    volume: 0.1,
    energy: ['low', 'medium'],
    timeRange: [0, 24], // 全天可用
  },
  quiet_night: {
    id: 'quiet_night',
    name: '夜晚的安静',
    file: '/audio/quiet-night.mp3',
    volume: 0.08,
    energy: ['critical'],
    timeRange: [22, 6],
  },
};

// 音景选择逻辑
export const selectSoundscape = (energyLevel) => {
  const hour = new Date().getHours();
  const candidates = Object.values(soundscapes).filter(s => {
    const matchEnergy = s.energy.includes(energyLevel);
    const [start, end] = s.timeRange;
    const matchTime = start < end 
      ? (hour >= start && hour < end)
      : (hour >= start || hour < end);
    return matchEnergy && matchTime;
  });
  return candidates[Math.floor(Math.random() * candidates.length)] || soundscapes.warm_water;
};

// 音景控制文案（不是播放/暂停）
export const soundControlTexts = {
  softer: '再轻一点',
  louder: '大声一点',
  mute: '关掉也行',
  unmute: '陪我一下',
};

// ─────────────────────────────────────────────────────────────────────────────
// 💬 文案配置
// ─────────────────────────────────────────────────────────────────────────────

export const texts = {
  // 能量选择
  energyLevels: [
    { emoji: '🫠', label: '一点力气都没有', level: 'critical', color: '#8B7BB8' },
    { emoji: '😵‍💫', label: '勉强能动', level: 'low', color: '#7BA3BB' },
    { emoji: '😐', label: '还能应付', level: 'medium', color: '#A8C686' },
    { emoji: '🙂', label: '状态不错', level: 'good', color: '#F0B67F' },
  ],

  // 引导话术（按能量分层）
  guidance: {
    critical: [
      { id: 'c1', message: '没关系', subtext: '躺着就好' },
      { id: 'c2', message: '不用洗', subtext: '只是陪你待一会' },
      { id: 'c3', message: '如果想坐起来', subtext: '我帮你数到三' },
      { id: 'c4', message: '水已经热了', subtext: '什么时候都行' },
    ],
    low: [
      { id: 'l1', message: '不用马上洗', subtext: '我们先坐起来就好' },
      { id: 'l2', message: '慢慢来', subtext: '深呼吸一下' },
      { id: 'l3', message: '水温调好了', subtext: '{temp}°C，刚刚好' },
      { id: 'l4', message: '浴室准备好了', subtext: '什么时候想动，都可以' },
    ],
    medium: [
      { id: 'm1', message: '今天辛苦了', subtext: '洗个澡放松一下' },
      { id: 'm2', message: '水温调好了', subtext: '{temp}°C' },
      { id: 'm3', message: '准备好了', subtext: '随时可以' },
    ],
    good: [
      { id: 'g1', message: '状态不错', subtext: '洗个澡会更舒服' },
      { id: 'g2', message: '一切就绪', subtext: '水温 {temp}°C' },
    ],
  },

  // 洗澡中陪伴语（极低存在感）
  companion: [
    { id: 'cp1', text: '我在这' },
    { id: 'cp2', text: '不着急' },
    { id: 'cp3', text: '水声很好听' },
    { id: 'cp4', text: '慢慢来' },
    { id: 'cp5', text: '这样就很好' },
    { id: 'cp6', text: '不用想别的' },
  ],

  // 音景出现时的提示
  soundMoments: {
    start: ['我放了一点点声音', '不用听，放着就好'],
    end: ['现在安静一点', '这样也很好'],
  },

  // 洗澡进度提示
  showerProgress: {
    start: '刚开始，不急',
    middle: '洗到一半了',
    long: '想结束就结束',
  },

  // 完成页文案（随机）
  completion: [
    { id: 'done1', title: '你刚刚照顾了自己', subtitle: '现在的状态，比刚才更轻松了' },
    { id: 'done2', title: '辛苦了', subtitle: '你值得被温柔对待' },
    { id: 'done3', title: '做得很好', subtitle: '现在可以休息一下了' },
  ],

  // 按钮文案
  buttons: {
    start: '开始',
    continue: ['好', '可以', '嗯'],
    ready: '我准备好了',
    skip: '今天先不洗了',
    complete: '洗完了',
    back: '返回',
    feedback: '告诉我感受',
    submit: '提交',
    skipFeedback: '跳过',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// 📊 反馈配置
// ─────────────────────────────────────────────────────────────────────────────

export const feedbackConfig = {
  mainQuestion: '刚才哪一刻，你觉得最舒服？',
  options: [
    { id: 'fb_guidance', label: '开始前的那些话', icon: '💬' },
    { id: 'fb_sound', label: '背景的声音', icon: '🎧' },
    { id: 'fb_companion', label: '洗澡时的陪伴', icon: '🫧' },
    { id: 'fb_done', label: '洗完之后', icon: '🌙' },
    { id: 'fb_none', label: '都还好', icon: '😐' },
  ],
  openQuestion: '想说点什么？（可以不填）',
};

// ─────────────────────────────────────────────────────────────────────────────
// 🎨 主题配置
// ─────────────────────────────────────────────────────────────────────────────

export const theme = {
  colors: {
    background: '#1a1a2e',
    backgroundLight: 'rgba(30,30,50,0.95)',
    primary: '#FFB786',
    primaryDark: '#F0A070',
    success: '#A8C686',
    text: 'rgba(255,255,255,0.95)',
    textMuted: 'rgba(255,255,255,0.5)',
    textFaint: 'rgba(255,255,255,0.3)',
    border: 'rgba(255,255,255,0.12)',
  },
  fonts: {
    main: "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'SF Mono', monospace",
  },
};
