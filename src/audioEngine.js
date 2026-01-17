// ═══════════════════════════════════════════════════════════════════════════
// ShowerMate 音景引擎
// 不是播放器，是情绪氛围控制器
// ═══════════════════════════════════════════════════════════════════════════

class SoundscapeEngine {
  constructor() {
    this.audioContext = null;
    this.gainNode = null;
    this.source = null;
    this.buffer = null;
    this.isPlaying = false;
    this.currentVolume = 0.15;
    this.isMuted = false;
  }

  // 初始化（必须在用户交互后调用）
  async init() {
    if (this.audioContext) return;
    
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.gainNode = this.audioContext.createGain();
    this.gainNode.connect(this.audioContext.destination);
    this.gainNode.gain.value = 0; // 初始静音，等待 fadeIn
  }

  // 加载音频文件
  async load(url) {
    try {
      await this.init();
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      this.buffer = await this.audioContext.decodeAudioData(arrayBuffer);
      return true;
    } catch (error) {
      console.error('[SoundscapeEngine] Load failed:', error);
      return false;
    }
  }

  // 开始播放（循环）
  start() {
    if (!this.buffer || this.isPlaying) return;

    this.source = this.audioContext.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.loop = true;
    this.source.connect(this.gainNode);
    this.source.start(0);
    this.isPlaying = true;

    // 自动 fadeIn
    this.fadeIn();
  }

  // 停止
  stop() {
    if (this.source && this.isPlaying) {
      this.fadeOut(() => {
        this.source.stop();
        this.source = null;
        this.isPlaying = false;
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 情绪控制方法（这才是对外暴露的 API）
  // ═══════════════════════════════════════════════════════════════════════════

  // 「再轻一点」
  setSoft() {
    this.currentVolume = Math.max(0.05, this.currentVolume - 0.05);
    this._smoothSetGain(this.currentVolume);
    return this.currentVolume;
  }

  // 「大声一点」（可选）
  setLouder() {
    this.currentVolume = Math.min(0.3, this.currentVolume + 0.05);
    this._smoothSetGain(this.currentVolume);
    return this.currentVolume;
  }

  // 「关掉也行」
  mute() {
    this.isMuted = true;
    this._smoothSetGain(0);
  }

  // 「陪我一下」（恢复）
  unmute() {
    this.isMuted = false;
    this._smoothSetGain(this.currentVolume);
  }

  // 切换静音
  toggleMute() {
    if (this.isMuted) {
      this.unmute();
    } else {
      this.mute();
    }
    return this.isMuted;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 内部方法
  // ═══════════════════════════════════════════════════════════════════════════

  // 渐入
  fadeIn(duration = 2) {
    if (!this.gainNode || !this.audioContext) return;
    
    const now = this.audioContext.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(0, now);
    this.gainNode.gain.linearRampToValueAtTime(this.currentVolume, now + duration);
  }

  // 渐出
  fadeOut(callback, duration = 2) {
    if (!this.gainNode || !this.audioContext) {
      callback?.();
      return;
    }

    const now = this.audioContext.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(0, now + duration);

    if (callback) {
      setTimeout(callback, duration * 1000);
    }
  }

  // 平滑设置音量
  _smoothSetGain(value, duration = 0.5) {
    if (!this.gainNode || !this.audioContext) return;

    const now = this.audioContext.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(value, now + duration);
  }

  // 获取当前状态
  getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      volume: this.currentVolume,
    };
  }

  // 销毁
  destroy() {
    this.stop();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// 单例导出
const soundEngine = new SoundscapeEngine();

export default soundEngine;
export { SoundscapeEngine };
