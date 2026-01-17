// ═══════════════════════════════════════════════════════════════════════════
// ShowerMate 数据采集模块
// 本地存储，不上云，先跑起来
// ═══════════════════════════════════════════════════════════════════════════

const STORAGE_KEY = 'showermate_sessions';

// 创建新会话
export const createSession = () => ({
  sessionId: `s_${Date.now()}`,
  startedAt: new Date().toISOString(),
  energy: null,           // 能量等级
  soundscape: null,       // 使用的音景
  guidanceViewed: [],     // 看了哪些引导文案
  companionShown: [],     // 显示了哪些陪伴语
  soundActions: [],       // 音景操作记录
  showerDuration: 0,      // 洗澡时长（秒）
  completed: false,       // 是否完成
  skippedAt: null,        // 在哪一步跳过
  feedback: null,         // 用户反馈
  endedAt: null,
});

// ═══════════════════════════════════════════════════════════════════════════
// 埋点方法（就这 4 个核心）
// ═══════════════════════════════════════════════════════════════════════════

export const logGuidance = (session, guidanceId, message) => {
  session.guidanceViewed.push({
    id: guidanceId,
    message,
    timestamp: Date.now(),
  });
};

export const logCompanion = (session, companionId, text) => {
  session.companionShown.push({
    id: companionId,
    text,
    timestamp: Date.now(),
  });
};

export const logSoundAction = (session, action) => {
  // action: 'start' | 'soft' | 'mute' | 'unmute' | 'stop'
  session.soundActions.push({
    action,
    timestamp: Date.now(),
  });
};

export const logFeedback = (session, mainAnswer, comment = '') => {
  session.feedback = {
    mainAnswer,
    comment,
    timestamp: Date.now(),
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// 存储方法
// ═══════════════════════════════════════════════════════════════════════════

export const saveSession = (session) => {
  try {
    session.endedAt = new Date().toISOString();
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    sessions.push(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch (e) {
    console.error('[Analytics] Save failed:', e);
    return false;
  }
};

export const getAllSessions = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (e) {
    return [];
  }
};

export const clearSessions = () => {
  localStorage.removeItem(STORAGE_KEY);
};

// ═══════════════════════════════════════════════════════════════════════════
// 分析方法（MVP 阶段用）
// ═══════════════════════════════════════════════════════════════════════════

export const getAnalytics = () => {
  const sessions = getAllSessions();
  const completed = sessions.filter(s => s.completed);
  
  return {
    // 基础数据
    totalSessions: sessions.length,
    completedSessions: completed.length,
    completionRate: sessions.length ? (completed.length / sessions.length * 100).toFixed(1) + '%' : '0%',
    
    // 平均洗澡时长
    avgDuration: completed.length 
      ? Math.round(completed.reduce((acc, s) => acc + s.showerDuration, 0) / completed.length)
      : 0,
    
    // 能量分布
    energyBreakdown: sessions.reduce((acc, s) => {
      if (s.energy) {
        acc[s.energy] = (acc[s.energy] || 0) + 1;
      }
      return acc;
    }, {}),
    
    // 反馈分布（最重要！）
    feedbackBreakdown: sessions.reduce((acc, s) => {
      if (s.feedback?.mainAnswer) {
        acc[s.feedback.mainAnswer] = (acc[s.feedback.mainAnswer] || 0) + 1;
      }
      return acc;
    }, {}),
    
    // 音景操作统计
    soundActions: sessions.reduce((acc, s) => {
      s.soundActions?.forEach(a => {
        acc[a.action] = (acc[a.action] || 0) + 1;
      });
      return acc;
    }, {}),
    
    // 哪句引导语后用户继续了
    guidanceEffectiveness: (() => {
      const stats = {};
      sessions.forEach(s => {
        s.guidanceViewed?.forEach((g, i) => {
          stats[g.id] = stats[g.id] || { views: 0, continued: 0, completed: 0 };
          stats[g.id].views++;
          if (i < s.guidanceViewed.length - 1 || s.completed) {
            stats[g.id].continued++;
          }
          if (s.completed) {
            stats[g.id].completed++;
          }
        });
      });
      return stats;
    })(),
  };
};

// 导出简易报告（可以复制出来分析）
export const exportReport = () => {
  const analytics = getAnalytics();
  const sessions = getAllSessions();
  
  return {
    generatedAt: new Date().toISOString(),
    summary: analytics,
    rawSessions: sessions,
  };
};
