// 接口定义
interface UsageStats {
  totalRequests: number;
  totalCents: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCacheWriteTokens: number;
  totalCacheReadTokens: number;
  totalTokens: number;
}

// PKCE 生成函数
async function generatePKCEPair(): Promise<{
  codeVerifier: string;
  codeChallenge: string;
}> {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  
  const codeVerifier = btoa(String.fromCharCode.apply(null, Array.from(array)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
    .substring(0, 43);

  const hashBuffer = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(codeVerifier)
  );
  
  const hashArray = new Uint8Array(hashBuffer);
  const codeChallenge = btoa(String.fromCharCode.apply(null, Array.from(hashArray)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  
  return { codeVerifier, codeChallenge };
}

// UUID 生成函数
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// 更新状态显示
function updateStatus(message: string, type: 'info' | 'success' | 'error' | 'loading') {
  const statusEl = document.getElementById('status')!;
  statusEl.className = `status-card ${type}`;
  
  const icons = {
    info: '💡',
    success: '✅',
    error: '❌',
    loading: '<div class="loader"></div>'
  };
  
  const icon = type === 'loading' ? icons.loading : `<div class="status-icon">${icons[type]}</div>`;
  statusEl.innerHTML = `${icon}<div class="status-text">${message}</div>`;
}

// 更新步骤状态
function updateStep(stepNum: number, status: 'pending' | 'active' | 'done') {
  const stepEl = document.getElementById(`step${stepNum}`)!;
  const stepContainer = stepEl.parentElement!;
  
  stepEl.className = `step-icon ${status}`;
  stepContainer.className = `step ${status}`;
  
  if (status === 'done') {
    stepEl.textContent = '✓';
  } else if (status === 'pending') {
    stepEl.textContent = stepNum.toString();
  } else if (status === 'active') {
    stepEl.innerHTML = '<div class="loader"></div>';
  }
}

// 保存调试日志
let debugLog: string[] = [];

function addDebugLog(message: string) {
  const timestamp = new Date().toLocaleTimeString('zh-CN');
  const logEntry = `[${timestamp}] ${message}`;
  debugLog.push(logEntry);
  console.log(logEntry);
  
  // 保存到 storage
  chrome.storage.local.set({
    debugLog: debugLog.join('\n')
  });
}

// 获取使用统计
async function fetchUsageStats(accessToken: string): Promise<UsageStats> {
  addDebugLog('[统计] 开始获取使用数据...');
  
  // 计算时间范围（最近30天）
  const endDate = Date.now();
  const startDate = endDate - (30 * 24 * 60 * 60 * 1000);
  
  const response = await fetch('https://cursor.com/api/dashboard/get-filtered-usage-events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      teamId: 0,
      startDate: startDate.toString(),
      endDate: endDate.toString(),
      page: 1,
      pageSize: 1000
    })
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  const data = await response.json();
  addDebugLog(`[统计] 获取到 ${data.totalUsageEventsCount} 条使用记录`);
  
  // 统计数据
  let totalCents = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalCacheWriteTokens = 0;
  let totalCacheReadTokens = 0;
  
  for (const event of data.usageEventsDisplay || []) {
    const usage = event.tokenUsage || {};
    totalInputTokens += usage.inputTokens || 0;
    totalOutputTokens += usage.outputTokens || 0;
    totalCacheWriteTokens += usage.cacheWriteTokens || 0;
    totalCacheReadTokens += usage.cacheReadTokens || 0;
    totalCents += usage.totalCents || 0;
  }
  
  const stats: UsageStats = {
    totalRequests: data.totalUsageEventsCount || 0,
    totalCents: totalCents / 100, // 转换为美元
    totalInputTokens,
    totalOutputTokens,
    totalCacheWriteTokens,
    totalCacheReadTokens,
    totalTokens: totalInputTokens + totalOutputTokens + totalCacheWriteTokens + totalCacheReadTokens
  };
  
  addDebugLog(`[统计] 总请求: ${stats.totalRequests}, 总花费: $${stats.totalCents.toFixed(2)}`);
  
  return stats;
}

// 显示使用统计
function displayUsageStats(stats: UsageStats) {
  const resultCard = document.getElementById('result')!;
  
  // 创建统计卡片HTML
  const statsHTML = `
    <div class="result-item" style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #e8f5e9;">
      <div class="result-label">📊 使用统计（最近30天）</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px;">
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">💰 总花费</div>
          <div style="font-size: 18px; font-weight: 700; color: #11998e;">$${stats.totalCents.toFixed(2)}</div>
        </div>
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">📝 总请求</div>
          <div style="font-size: 18px; font-weight: 700; color: #667eea;">${stats.totalRequests}</div>
        </div>
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">📥 输入 Tokens</div>
          <div style="font-size: 14px; font-weight: 600; color: #333;">${stats.totalInputTokens.toLocaleString()}</div>
        </div>
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">📤 输出 Tokens</div>
          <div style="font-size: 14px; font-weight: 600; color: #333;">${stats.totalOutputTokens.toLocaleString()}</div>
        </div>
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">💾 缓存写入</div>
          <div style="font-size: 14px; font-weight: 600; color: #333;">${stats.totalCacheWriteTokens.toLocaleString()}</div>
        </div>
        <div style="background: #f5f5f5; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #666; margin-bottom: 4px;">📖 缓存读取</div>
          <div style="font-size: 14px; font-weight: 600; color: #333;">${stats.totalCacheReadTokens.toLocaleString()}</div>
        </div>
      </div>
      <div style="margin-top: 12px; padding: 12px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; color: white; text-align: center;">
        <div style="font-size: 11px; opacity: 0.9; margin-bottom: 4px;">🎯 总 Token 使用量</div>
        <div style="font-size: 20px; font-weight: 700;">${stats.totalTokens.toLocaleString()}</div>
      </div>
    </div>
  `;
  
  // 添加到结果卡片
  resultCard.innerHTML += statsHTML;
}

// 轮询获取 Token
async function pollAuthStatus(
  uuid: string, 
  verifier: string, 
  maxAttempts = 30,
  onProgress?: (attempt: number) => void
): Promise<{
  userId: string;
  accessToken: string;
}> {
  let attempts = 0;
  debugLog = []; // 重置日志
  
  addDebugLog(`开始轮询 - UUID: ${uuid.substring(0, 8)}...`);
  addDebugLog(`Verifier: ${verifier.substring(0, 10)}...`);
  
  while (attempts < maxAttempts) {
    attempts++;
    if (onProgress) {
      onProgress(attempts);
    }
    
    try {
      addDebugLog(`[尝试 ${attempts}/${maxAttempts}] 发送请求...`);
      
      const url = `https://api2.cursor.sh/auth/poll?uuid=${uuid}&verifier=${verifier}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/0.48.6 Chrome/132.0.6834.210 Electron/34.3.4 Safari/537.36',
          'Accept': '*/*',
          'Accept-Language': 'en-US,en;q=0.9',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      addDebugLog(`[尝试 ${attempts}] 响应状态: ${response.status}`);

      if (!response.ok) {
        addDebugLog(`[尝试 ${attempts}] HTTP 错误: ${response.status} ${response.statusText}`);
        
        // 尝试读取错误响应
        try {
          const errorText = await response.text();
          addDebugLog(`[尝试 ${attempts}] 错误内容: ${errorText.substring(0, 200)}`);
        } catch {}
        
        // 4xx 错误不重试
        if (response.status >= 400 && response.status < 500) {
          throw new Error(`认证失败 (HTTP ${response.status})，请重新开始流程`);
        }
        // 5xx 错误继续重试
      } else {
        const data = await response.json();
        addDebugLog(`[尝试 ${attempts}] 响应数据: ${JSON.stringify(data).substring(0, 100)}...`);
        
        const accessToken = data.accessToken;
        const authId = data.authId || '';

        if (accessToken) {
          addDebugLog('[成功] Token 获取成功！');
          let userId = '';
          if (authId.includes('|')) {
            userId = authId.split('|')[1];
          }
          return { userId, accessToken };
        }
        
        addDebugLog(`[尝试 ${attempts}] Token 尚未就绪，继续等待...`);
      }

      // 等待后继续
      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : '未知错误';
      addDebugLog(`[尝试 ${attempts}] 异常: ${errorMsg}`);
      
      // 如果是认证失败等致命错误，直接抛出
      if (error instanceof Error && error.message.includes('认证失败')) {
        throw error;
      }
      
      // 其他错误继续重试
      if (attempts >= maxAttempts) {
        throw new Error(`轮询失败: ${errorMsg}`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  addDebugLog('[失败] 轮询超时');
  throw new Error('轮询超时（60秒），请确保已在授权窗口中点击 "Yes, Log In"');
}

// 主流程
async function startAutoProcess() {
  const startBtn = document.getElementById('startBtn') as HTMLButtonElement;
  const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;
  const skipBtn = document.getElementById('skipBtn') as HTMLButtonElement;
  const resultDiv = document.getElementById('result')!;
  
  startBtn.disabled = true;
  copyBtn.style.display = 'none';
  skipBtn.style.display = 'none';
  resultDiv.classList.remove('show');

  try {
    // 步骤 1: 读取 Session Token
    updateStep(1, 'active');
    updateStatus('正在读取 Cursor Session Token...', 'loading');
    
    console.log('[Step 1] Reading cookie from cursor.com...');
    
    const cookies = await chrome.cookies.getAll({ 
      domain: '.cursor.com',
      name: 'WorkosCursorSessionToken'
    });
    
    console.log('[Step 1] Cookies found:', cookies.length);
    
    if (cookies.length === 0) {
      throw new Error('未找到 Session Token，请先访问 cursor.com 并登录账号');
    }
    
    const sessionToken = cookies[0].value;
    console.log('[Step 1] Session token retrieved successfully');
    updateStep(1, 'done');
    
    // 步骤 2: 生成认证参数
    updateStep(2, 'active');
    updateStatus('正在生成 PKCE 认证参数...', 'loading');
    
    console.log('[Step 2] Generating PKCE pair...');
    const { codeVerifier, codeChallenge } = await generatePKCEPair();
    const uuid = generateUUID();
    const clientLoginUrl = `https://www.cursor.com/cn/loginDeepControl?challenge=${codeChallenge}&uuid=${uuid}&mode=login`;
    
    console.log('[Step 2] UUID:', uuid);
    console.log('[Step 2] Auth URL:', clientLoginUrl);
    
    updateStep(2, 'done');
    
    // 步骤 3: 打开授权窗口
    updateStep(3, 'active');
    updateStatus('正在打开授权窗口...', 'loading');
    
    console.log('[Step 3] Opening auth window...');
    const authWindow = await chrome.windows.create({
      url: clientLoginUrl,
      type: 'popup',
      width: 500,
      height: 650,
      focused: true
    });
    
    console.log('[Step 3] Auth window opened, ID:', authWindow.id);
    updateStep(3, 'done');
    
    // 步骤 4: 等待用户授权（简化版 - 不等窗口关闭）
    updateStep(4, 'active');
    
    addDebugLog('[步骤4] 等待用户点击授权...');
    addDebugLog(`[步骤4] 授权窗口 ID: ${authWindow.id}`);
    
    // 新策略：给用户8秒时间点击授权，然后直接开始获取Token
    // 不需要等窗口关闭！授权完成后API就会返回Token
    
    let countdown = 8;
    const waitForAuth = new Promise<void>((resolve) => {
      const countInterval = setInterval(() => {
        countdown--;
        if (countdown > 0) {
          updateStatus(`请在授权窗口中点击 "Yes, Log In"...\n\n⏰ ${countdown} 秒后开始获取 Token`, 'loading');
          addDebugLog(`[步骤4] 等待授权，倒计时: ${countdown} 秒`);
        } else {
          addDebugLog('[步骤4] 等待结束，开始获取Token');
          clearInterval(countInterval);
          resolve();
        }
      }, 1000);
    });
    
    // 显示手动跳过按钮（2秒后）
    setTimeout(() => {
      skipBtn.style.display = 'block';
    }, 2000);
    
    // 手动跳过处理
    let manualSkipped = false;
    const skipHandler = () => {
      manualSkipped = true;
      addDebugLog('[步骤4] 用户手动跳过等待');
    };
    skipBtn.addEventListener('click', skipHandler, { once: true });
    
    // 等待授权或手动跳过
    await Promise.race([
      waitForAuth,
      new Promise<void>((resolve) => {
        const checkSkip = setInterval(() => {
          if (manualSkipped) {
            clearInterval(checkSkip);
            resolve();
          }
        }, 100);
      })
    ]);
    
    skipBtn.style.display = 'none';
    
    // 不要在这里关闭授权窗口！让它保持打开，获取成功后再关
    addDebugLog('[步骤4] 保持授权窗口打开，继续获取Token');
    
    updateStep(4, 'done');
    
    // 步骤 5: 轮询获取 Token
    updateStep(5, 'active');
    updateStatus('正在获取 Access Token，请稍候（最多尝试30次，每次2秒）...', 'loading');
    
    let pollAttempt = 0;
    const result = await pollAuthStatus(uuid, codeVerifier, 30, (attempt) => {
      pollAttempt = attempt;
      updateStatus(`正在获取 Access Token... (第 ${attempt}/30 次尝试)`, 'loading');
    });
    
    updateStep(5, 'done');
    
    // ✅ 立即保存数据（最优先）
    addDebugLog('[成功] 立即保存Token到storage');
    await chrome.storage.local.set({
      lastToken: result.accessToken,
      lastUserId: result.userId,
      lastUpdate: new Date().toISOString()
    });
    
    // 显示结果
    document.getElementById('userId')!.textContent = result.userId || '未提供';
    document.getElementById('accessToken')!.textContent = result.accessToken;
    resultDiv.classList.add('show');
    
    updateStatus('✅ Token 获取成功！正在获取使用统计...', 'loading');
    copyBtn.style.display = 'block';
    
    // 获取使用统计
    try {
      const stats = await fetchUsageStats(result.accessToken);
      displayUsageStats(stats);
      updateStatus('✅ Token 获取成功！统计数据已加载\n\n💡 提示：您可以手动关闭授权窗口', 'success');
    } catch (error) {
      addDebugLog('[统计] 获取使用统计失败: ' + (error instanceof Error ? error.message : '未知错误'));
      updateStatus('✅ Token 获取成功！\n⚠️ 统计数据获取失败\n\n💡 提示：您可以手动关闭授权窗口', 'success');
    }
    
    // 不自动关闭授权窗口，避免popup失焦而关闭
    // 让用户手动关闭授权窗口
    addDebugLog('[完成] Token获取成功，请手动关闭授权窗口');
    
  } catch (error) {
    console.error('[Main Process] Error:', error);
    updateStatus(`❌ 错误: ${error instanceof Error ? error.message : '未知错误'}`, 'error');
    
    // 重置步骤状态
    for (let i = 1; i <= 5; i++) {
      const stepEl = document.getElementById(`step${i}`)!;
      if (!stepEl.classList.contains('done')) {
        stepEl.className = 'step-icon pending';
        stepEl.textContent = i.toString();
      }
    }
    
    // 显示更详细的错误信息
    const debugBtn = document.getElementById('debugBtn') as HTMLButtonElement;
    debugBtn.style.display = 'block';
    
    if (error instanceof Error) {
      if (error.message.includes('超时')) {
        updateStatus(
          `❌ ${error.message}\n\n💡 提示：\n1. 确保在授权窗口点击了"Yes, Log In"\n2. 检查网络连接是否正常\n3. 点击"查看调试信息"了解详情\n4. 尝试重新点击"一键获取"`,
          'error'
        );
      }
    }
  } finally {
    startBtn.disabled = false;
  }
}

// 复制 Token
async function copyToken() {
  const tokenEl = document.getElementById('accessToken')!;
  const token = tokenEl.textContent || '';
  
  try {
    await navigator.clipboard.writeText(token);
    
    const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;
    const originalHTML = copyBtn.innerHTML;
    copyBtn.innerHTML = '<span>✅ 已复制到剪贴板！</span>';
    
    setTimeout(() => {
      copyBtn.innerHTML = originalHTML;
    }, 2000);
  } catch (error) {
    alert('复制失败，请手动复制');
  }
}

// 显示调试信息
function showDebugInfo() {
  chrome.storage.local.get(['debugLog'], (data) => {
    const log = data.debugLog || '暂无调试信息';
    alert('调试信息：\n\n' + log + '\n\n请查看浏览器控制台获取更多信息');
  });
}

// 事件监听
document.getElementById('startBtn')!.addEventListener('click', startAutoProcess);
document.getElementById('copyBtn')!.addEventListener('click', copyToken);
document.getElementById('debugBtn')!.addEventListener('click', showDebugInfo);
// skipBtn 的监听器在流程中动态添加

// 页面加载时检查是否有保存的 Token
chrome.storage.local.get(['lastToken', 'lastUserId', 'lastUpdate'], (data) => {
  if (data.lastToken) {
    const updateTime = new Date(data.lastUpdate).toLocaleString('zh-CN');
    
    // 显示上次获取的结果
    const resultDiv = document.getElementById('result')!;
    const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;
    const debugBtn = document.getElementById('debugBtn') as HTMLButtonElement;
    
    document.getElementById('userId')!.textContent = data.lastUserId || '未提供';
    document.getElementById('accessToken')!.textContent = data.lastToken;
    resultDiv.classList.add('show');
    copyBtn.style.display = 'block';
    debugBtn.style.display = 'block';
    
    updateStatus(`✅ 上次获取成功\n时间: ${updateTime}\n\nToken 已自动加载，可直接复制使用`, 'success');
  }
});
