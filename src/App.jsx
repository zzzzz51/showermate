import React, { useState, useEffect, useRef, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// 配置（实际项目从 config.js import）
// ═══════════════════════════════════════════════════════════════════════════

const soundscapes = {
  warm_water: { id: 'warm_water', name: '温温的水声', file: '/audio/warm-water.mp3', volume: 0.15, energy: ['critical', 'low'], timeRange: [20, 6] },
  soft_piano: { id: 'soft_piano', name: '软软的旋律', file: '/audio/soft-piano.mp3', volume: 0.12, energy: ['medium', 'good'], timeRange: [6, 20] },
  rain_soft: { id: 'rain_soft', name: '小雨的声音', file: '/audio/rain-soft.mp3', volume: 0.1, energy: ['low', 'medium'], timeRange: [0, 24] },
};

const selectSoundscape = (energyLevel) => {
  const hour = new Date().getHours();
  const candidates = Object.values(soundscapes).filter(s => {
    const matchEnergy = s.energy.includes(energyLevel);
    const [start, end] = s.timeRange;
    const matchTime = start < end ? (hour >= start && hour < end) : (hour >= start || hour < end);
    return matchEnergy && matchTime;
  });
  return candidates[Math.floor(Math.random() * candidates.length)] || soundscapes.warm_water;
};

const texts = {
  energyLevels: [
    { emoji: '🫠', label: '一点力气都没有', level: 'critical', color: '#8B7BB8' },
    { emoji: '😵‍💫', label: '勉强能动', level: 'low', color: '#7BA3BB' },
    { emoji: '😐', label: '还能应付', level: 'medium', color: '#A8C686' },
    { emoji: '🙂', label: '状态不错', level: 'good', color: '#F0B67F' },
  ],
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
  companion: [
    { id: 'cp1', text: '我在这' },
    { id: 'cp2', text: '不着急' },
    { id: 'cp3', text: '水声很好听' },
    { id: 'cp4', text: '慢慢来' },
    { id: 'cp5', text: '这样就很好' },
  ],
  completion: [
    { id: 'done1', title: '你刚刚照顾了自己', subtitle: '现在的状态，比刚才更轻松了' },
    { id: 'done2', title: '辛苦了', subtitle: '你值得被温柔对待' },
    { id: 'done3', title: '做得很好', subtitle: '现在可以休息一下了' },
  ],
};

const feedbackConfig = {
  mainQuestion: '刚才哪一刻，你觉得最舒服？',
  options: [
    { id: 'fb_guidance', label: '开始前的那些话', icon: '💬' },
    { id: 'fb_sound', label: '背景的声音', icon: '🎧' },
    { id: 'fb_companion', label: '洗澡时的陪伴', icon: '🫧' },
    { id: 'fb_done', label: '洗完之后', icon: '🌙' },
    { id: 'fb_none', label: '都还好', icon: '😐' },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// 音景引擎（简化版，内嵌）
// ═══════════════════════════════════════════════════════════════════════════

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.gain = null;
    this.source = null;
    this.buffer = null;
    this.playing = false;
    this.volume = 0.15;
  }

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    this.gain.gain.value = 0;
  }

  async load(url) {
    try {
      await this.init();
      // 演示模式：使用 Web Audio 生成简单的白噪音/环境音
      // 实际项目替换为真实音频文件
      this._createAmbientNoise();
      return true;
    } catch (e) {
      console.log('[Sound] Using fallback ambient');
      return false;
    }
  }

  _createAmbientNoise() {
    // 创建简单的环境音（棕噪音，比白噪音更柔和）
    const bufferSize = 2 * this.ctx.sampleRate;
    this.buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // 增益
    }
  }

  start() {
    if (this.playing || !this.buffer) return;
    this.source = this.ctx.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.loop = true;
    this.source.connect(this.gain);
    this.source.start();
    this.playing = true;
    this._fadeIn();
  }

  _fadeIn() {
    const now = this.ctx.currentTime;
    this.gain.gain.setValueAtTime(0, now);
    this.gain.gain.linearRampToValueAtTime(this.volume, now + 2);
  }

  setSoft() {
    this.volume = Math.max(0.03, this.volume - 0.04);
    this._setGain(this.volume);
  }

  mute() {
    this._setGain(0);
  }

  unmute() {
    this._setGain(this.volume);
  }

  _setGain(v) {
    if (!this.gain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.gain.gain.setValueAtTime(this.gain.gain.value, now);
    this.gain.gain.linearRampToValueAtTime(v, now + 0.5);
  }

  stop() {
    if (this.source && this.playing) {
      this._setGain(0);
      setTimeout(() => {
        try { this.source.stop(); } catch(e) {}
        this.playing = false;
      }, 600);
    }
  }
}

const soundEngine = new SoundEngine();

// ═══════════════════════════════════════════════════════════════════════════
// 数据采集
// ═══════════════════════════════════════════════════════════════════════════

const createSession = () => ({
  id: `s_${Date.now()}`,
  startedAt: new Date().toISOString(),
  energy: null,
  soundscape: null,
  guidanceViewed: [],
  companionShown: [],
  soundActions: [],
  showerDuration: 0,
  completed: false,
  feedback: null,
});

const saveSession = (session) => {
  try {
    session.endedAt = new Date().toISOString();
    const sessions = JSON.parse(localStorage.getItem('showermate_sessions') || '[]');
    sessions.push(session);
    localStorage.setItem('showermate_sessions', JSON.stringify(sessions));
  } catch (e) { console.error(e); }
};

// ═══════════════════════════════════════════════════════════════════════════
// 样式
// ═══════════════════════════════════════════════════════════════════════════

const css = `
  @keyframes breathe { 0%, 100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.08); opacity: 0.9; } }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
  @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes whisper { 0% { opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes wave { 0%, 100% { transform: scaleY(0.5); } 50% { transform: scaleY(1); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes droplet { 0% { transform: translateY(-10px); opacity: 0; } 50% { opacity: 0.6; } 100% { transform: translateY(100px); opacity: 0; } }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body { margin: 0; background: #1a1a2e; }
`;

// ═══════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════

const Orb = ({ active, size = 180 }) => (
  <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
    <div style={{
      position: 'absolute', inset: '-20px',
      background: 'radial-gradient(circle, rgba(255,183,134,0.2) 0%, transparent 70%)',
      borderRadius: '50%', animation: active ? 'breathe 4s ease-in-out infinite' : 'none',
    }} />
    <div style={{
      position: 'absolute', inset: 0,
      background: 'linear-gradient(135deg, #FFB786, #F0A070, #E89060)',
      borderRadius: '50%', animation: active ? 'breathe 4s ease-in-out infinite' : 'none',
      boxShadow: '0 10px 40px rgba(255,183,134,0.3)',
    }} />
    <div style={{
      position: 'absolute', top: '15%', left: '20%', width: '35%', height: '35%',
      background: 'radial-gradient(circle, rgba(255,255,255,0.4), transparent 70%)', borderRadius: '50%',
    }} />
  </div>
);

const Dots = ({ current, total }) => (
  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 24 }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{
        width: i === current ? 24 : 8, height: 8, borderRadius: 4,
        background: i <= current ? '#FFB786' : 'rgba(255,255,255,0.2)', transition: 'all 0.4s',
      }} />
    ))}
  </div>
);

const SoundBar = ({ name, onSoft, onMute, muted }) => (
  <div style={{
    position: 'absolute', top: 70, left: '50%', transform: 'translateX(-50)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    animation: 'fadeIn 1s', zIndex: 10,
  }}>
    <div style={{ display: 'flex', gap: 3, alignItems: 'center', height: 20 }}>
      {[0.3, 0.5, 0.8, 1, 0.8, 0.5, 0.3].map((h, i) => (
        <div key={i} style={{
          width: 3, height: h * 16, background: muted ? 'rgba(255,255,255,0.2)' : 'rgba(255,183,134,0.6)',
          borderRadius: 2, animation: muted ? 'none' : `wave ${0.8 + i * 0.1}s ease-in-out infinite`,
          animationDelay: `${i * 0.1}s`,
        }} />
      ))}
    </div>
    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{name}</span>
    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
      <button onClick={onSoft} style={smallBtnStyle}>再轻一点</button>
      <button onClick={onMute} style={smallBtnStyle}>{muted ? '陪我一下' : '关掉也行'}</button>
    </div>
  </div>
);

const smallBtnStyle = {
  background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 14,
  padding: '6px 14px', color: 'rgba(255,255,255,0.7)', fontSize: 12, cursor: 'pointer',
};

const Whisper = ({ text }) => (
  <div style={{
    position: 'absolute', top: 50, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(255,255,255,0.08)', padding: '10px 20px', borderRadius: 20,
    animation: 'whisper 4s forwards', zIndex: 20,
  }}>
    <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>{text}</span>
  </div>
);

const Droplet = ({ delay, left }) => (
  <div style={{
    position: 'absolute', left: `${left}%`, top: -20, width: 8, height: 12,
    background: 'linear-gradient(180deg, rgba(255,255,255,0.8), rgba(173,216,230,0.6))',
    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
    animation: `droplet 3s ease-in infinite`, animationDelay: `${delay}s`, opacity: 0,
  }} />
);

const Feedback = ({ onSubmit, onSkip }) => {
  const [selected, setSelected] = useState(null);
  return (
    <div style={{ textAlign: 'center', animation: 'fadeInUp 0.8s' }}>
      <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)', marginBottom: 24 }}>
        {feedbackConfig.mainQuestion}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        {feedbackConfig.options.map(o => (
          <button key={o.id} onClick={() => setSelected(o.id)} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: selected === o.id ? 'rgba(255,183,134,0.2)' : 'rgba(255,255,255,0.05)',
            border: selected === o.id ? '1px solid rgba(255,183,134,0.5)' : '1px solid rgba(255,255,255,0.1)',
            borderRadius: 16, padding: '14px 20px', cursor: 'pointer', transition: 'all 0.3s',
          }}>
            <span style={{ fontSize: 20 }}>{o.icon}</span>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>{o.label}</span>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button onClick={onSkip} style={secondaryBtnStyle}>跳过</button>
        <button onClick={() => selected && onSubmit(selected)} style={{
          ...primaryBtnStyle, opacity: selected ? 1 : 0.5,
        }}>提交</button>
      </div>
    </div>
  );
};

const primaryBtnStyle = {
  background: 'linear-gradient(135deg, #FFB786, #F0A070)', border: 'none', borderRadius: 24,
  padding: '14px 32px', color: '#1a1a2e', fontSize: 15, fontWeight: 600, cursor: 'pointer',
};
const secondaryBtnStyle = {
  background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 24,
  padding: '14px 24px', color: 'rgba(255,255,255,0.7)', fontSize: 14, cursor: 'pointer',
};

// ═══════════════════════════════════════════════════════════════════════════
// 主应用
// ═══════════════════════════════════════════════════════════════════════════

export default function App() {
  const [stage, setStage] = useState('welcome');
  const [energy, setEnergy] = useState(null);
  const [soundscape, setSoundscape] = useState(null);
  const [soundMuted, setSoundMuted] = useState(false);
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(0);
  const [whisper, setWhisper] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [session, setSession] = useState(createSession);
  const [temp] = useState(38);
  const timerRef = useRef(null);
  const whisperRef = useRef(null);

  const flow = energy ? texts.guidance[energy.level] || texts.guidance.low : texts.guidance.low;
  const parse = (t) => t.replace('{temp}', temp);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';

  useEffect(() => {
    if (stage === 'showering') {
      timerRef.current = setInterval(() => setTime(t => t + 1), 1000);
      whisperRef.current = setInterval(() => {
        if (Math.random() > 0.7) {
          const w = texts.companion[Math.floor(Math.random() * texts.companion.length)];
          setWhisper(w.text);
          setSession(s => ({ ...s, companionShown: [...s.companionShown, w.id] }));
          setTimeout(() => setWhisper(null), 4000);
        }
      }, 45000);
    }
    return () => { clearInterval(timerRef.current); clearInterval(whisperRef.current); };
  }, [stage]);

  const pickEnergy = async (e) => {
    setEnergy(e);
    const s = selectSoundscape(e.level);
    setSoundscape(s);
    setSession(prev => ({ ...prev, energy: e.level, soundscape: s.id }));
    setStage('preparing');
    await soundEngine.load(s.file);
    setTimeout(() => { setStage('guidance'); soundEngine.start(); }, 1500);
  };

  const nextStep = () => {
    const g = flow[step];
    setSession(s => ({ ...s, guidanceViewed: [...s.guidanceViewed, g.id] }));
    if (step < flow.length - 1) setStep(s => s + 1);
    else setStage('showering');
  };

  const handleSoft = () => {
    soundEngine.setSoft();
    setSession(s => ({ ...s, soundActions: [...s.soundActions, 'soft'] }));
  };

  const handleMute = () => {
    if (soundMuted) { soundEngine.unmute(); setSoundMuted(false); }
    else { soundEngine.mute(); setSoundMuted(true); }
    setSession(s => ({ ...s, soundActions: [...s.soundActions, soundMuted ? 'unmute' : 'mute'] }));
  };

  const finish = () => {
    clearInterval(timerRef.current);
    clearInterval(whisperRef.current);
    soundEngine.stop();
    const c = texts.completion[Math.floor(Math.random() * texts.completion.length)];
    setCompletion(c);
    setSession(s => ({ ...s, showerDuration: time, completed: true }));
    setStage('complete');
  };

  const submitFeedback = (ans) => {
    const final = { ...session, feedback: { mainAnswer: ans } };
    saveSession(final);
    setShowFeedback(false);
    restart();
  };

  const skipFeedback = () => {
    saveSession(session);
    setShowFeedback(false);
    restart();
  };

  const restart = () => {
    setStage('welcome');
    setEnergy(null);
    setSoundscape(null);
    setSoundMuted(false);
    setStep(0);
    setTime(0);
    setWhisper(null);
    setShowFeedback(false);
    setSession(createSession());
  };

  const skip = () => {
    saveSession({ ...session, skippedAt: step });
    restart();
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const prog = time < 60 ? '刚开始，不急' : time < 300 ? '洗到一半了' : '想结束就结束';
  const btnText = step === flow.length - 1 ? '我准备好了' : ['好', '可以', '嗯'][step % 3];

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(160deg, #1a1a2e, #16213e, #1a1a2e)',
      fontFamily: "'SF Pro Display', -apple-system, sans-serif",
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden',
    }}>
      <style>{css}</style>

      {/* 环境光 */}
      <div style={{
        position: 'absolute', top: '10%', right: '10%', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(255,183,134,0.08), transparent 70%)',
        borderRadius: '50%', animation: 'float 8s ease-in-out infinite',
      }} />

      {/* 手机框 */}
      <div style={{
        width: '100%', maxWidth: 390, minHeight: 700,
        background: 'linear-gradient(180deg, rgba(30,30,50,0.95), rgba(25,25,45,0.98))',
        borderRadius: 40, padding: 20,
        boxShadow: '0 25px 80px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.08)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* 状态栏 */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '8px 12px 24px', color: 'rgba(255,255,255,0.6)', fontSize: 14,
        }}>
          <span>{new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
          <div style={{ width: 120, height: 28, background: '#000', borderRadius: 20 }} />
          <span>🔋 86%</span>
        </div>

        {/* 内容 */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: 580, padding: '20px 10px',
        }}>

          {/* Welcome */}
          {stage === 'welcome' && (
            <div style={{ textAlign: 'center', animation: 'fadeInUp 0.8s' }}>
              <div style={{ marginBottom: 40 }}><Orb active /></div>
              <h1 style={{ fontSize: 28, fontWeight: 300, color: 'rgba(255,255,255,0.95)', margin: '0 0 8px' }}>{greeting}</h1>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', margin: '0 0 48px' }}>今天过得怎么样？</p>
              <button onClick={() => setStage('energy')} style={primaryBtnStyle}>开始</button>
            </div>
          )}

          {/* Energy */}
          {stage === 'energy' && (
            <div style={{ width: '100%' }}>
              <div style={{ textAlign: 'center', marginBottom: 36 }}>
                <h2 style={{ fontSize: 22, fontWeight: 300, color: 'rgba(255,255,255,0.95)', margin: '0 0 8px' }}>现在有多少力气？</h2>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: 0 }}>选一个最接近的</p>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                {texts.energyLevels.map((e, i) => (
                  <button key={e.level} onClick={() => pickEnergy(e)} style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                    padding: '16px 18px', background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, cursor: 'pointer',
                    animation: `fadeInUp 0.6s forwards`, animationDelay: `${i * 0.1}s`, opacity: 0,
                  }}>
                    <span style={{ fontSize: 32 }}>{e.emoji}</span>
                    <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, maxWidth: 70, textAlign: 'center', lineHeight: 1.3 }}>{e.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Preparing */}
          {stage === 'preparing' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 80, height: 80, margin: '0 auto 32px', borderRadius: '50%',
                border: '3px solid rgba(255,183,134,0.3)', borderTopColor: '#FFB786', animation: 'spin 1s linear infinite',
              }} />
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.8)' }}>正在为你准备...</p>
            </div>
          )}

          {/* Guidance */}
          {stage === 'guidance' && (
            <div style={{ width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
              {soundscape && step === 0 && (
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', animation: 'fadeIn 1s' }}>我放了一点点声音</p>
              )}
              <div style={{ marginBottom: 20 }}><Orb active size={140} /></div>
              <div key={step} style={{ textAlign: 'center', animation: 'fadeInUp 0.8s' }}>
                <p style={{ fontSize: 24, color: 'rgba(255,255,255,0.95)', fontWeight: 300, margin: '0 0 12px' }}>
                  {parse(flow[step].message)}
                </p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                  {parse(flow[step].subtext)}
                </p>
              </div>
              <Dots current={step} total={flow.length} />
              <button onClick={nextStep} style={{
                ...primaryBtnStyle,
                background: step === flow.length - 1 ? primaryBtnStyle.background : 'rgba(255,255,255,0.1)',
                color: step === flow.length - 1 ? '#1a1a2e' : 'rgba(255,255,255,0.9)',
                border: step === flow.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.2)',
              }}>{btnText}</button>
              <button onClick={skip} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: 13, cursor: 'pointer' }}>
                今天先不洗了
              </button>
            </div>
          )}

          {/* Showering */}
          {stage === 'showering' && (
            <div style={{ width: '100%', textAlign: 'center', position: 'relative' }}>
              {whisper && <Whisper text={whisper} />}
              {soundscape && <SoundBar name={soundscape.name} onSoft={handleSoft} onMute={handleMute} muted={soundMuted} />}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, overflow: 'hidden', opacity: 0.5 }}>
                {[15, 30, 45, 60, 75, 85].map((l, i) => <Droplet key={i} delay={i * 0.5} left={l} />)}
              </div>
              <div style={{
                background: 'rgba(255,183,134,0.08)', borderRadius: '50%', width: 160, height: 160,
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '80px auto 32px',
                boxShadow: '0 0 60px rgba(255,183,134,0.15)',
              }}>
                <span style={{ fontSize: 48, fontWeight: 200, color: '#FFB786', fontFamily: 'SF Mono, monospace' }}>{fmt(time)}</span>
              </div>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>{prog}</p>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>水温 {temp}°C</p>
              <button onClick={finish} style={{
                background: 'linear-gradient(135deg, #A8C686, #8FB870)', border: 'none', borderRadius: 30,
                padding: '18px 48px', color: '#1a1a2e', fontSize: 16, fontWeight: 600, cursor: 'pointer',
                marginTop: 48, boxShadow: '0 8px 32px rgba(168,198,134,0.3)',
              }}>洗完了</button>
            </div>
          )}

          {/* Complete */}
          {stage === 'complete' && !showFeedback && (
            <div style={{ textAlign: 'center', animation: 'fadeInUp 0.8s' }}>
              <div style={{ fontSize: 72, marginBottom: 24, animation: 'float 3s ease-in-out infinite' }}>🌙</div>
              <h2 style={{ fontSize: 26, fontWeight: 300, color: 'rgba(255,255,255,0.95)', margin: '0 0 16px' }}>
                {completion?.title || '你刚刚照顾了自己'}
              </h2>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginBottom: 32 }}>
                {completion?.subtitle || '现在的状态，比刚才更轻松了'}
              </p>
              {time > 0 && <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>{fmt(time)}</p>}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button onClick={() => setShowFeedback(true)} style={primaryBtnStyle}>告诉我感受</button>
                <button onClick={restart} style={secondaryBtnStyle}>返回</button>
              </div>
            </div>
          )}

          {/* Feedback */}
          {stage === 'complete' && showFeedback && (
            <Feedback onSubmit={submitFeedback} onSkip={skipFeedback} />
          )}
        </div>

        {/* 底部指示条 */}
        <div style={{
          position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
          width: 120, height: 5, background: 'rgba(255,255,255,0.3)', borderRadius: 3,
        }} />
      </div>

      <p style={{ marginTop: 32, color: 'rgba(255,255,255,0.3)', fontSize: 13, letterSpacing: 2 }}>SHOWERMATE</p>
    </div>
  );
}
