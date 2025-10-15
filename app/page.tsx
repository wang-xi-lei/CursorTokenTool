'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generatePKCEPair, generateUUID } from '@/lib/utils/crypto';
import { Rocket, Target, Copy, CheckCircle2, AlertCircle, HelpCircle, Trash2 } from 'lucide-react';

interface AuthInfo {
  uuid: string;
  codeVerifier: string;
  clientLoginUrl: string;
}

interface AuthResult {
  userId: string;
  accessToken: string;
}

export default function Home() {
  const [sessionToken, setSessionToken] = useState('');
  const [authInfo, setAuthInfo] = useState<AuthInfo | null>(null);
  const [result, setResult] = useState<string>('等待开始认证流程...');
  const [resultType, setResultType] = useState<'info' | 'success' | 'error'>('info');
  const [isAuthStarting, setIsAuthStarting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [authResult, setAuthResult] = useState<AuthResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // 页面加载时从 localStorage 读取保存的 Token
  useEffect(() => {
    const savedToken = localStorage.getItem('cursor_session_token');
    if (savedToken) {
      setSessionToken(savedToken);
      setResult('✅ 已自动加载之前保存的 Session Token');
      setResultType('success');
    }
  }, []);

  // 当 Token 改变时自动保存到 localStorage
  const handleTokenChange = (value: string) => {
    setSessionToken(value);
    if (value.trim()) {
      localStorage.setItem('cursor_session_token', value.trim());
    }
  };

  // 清除保存的 Token
  const handleClearToken = () => {
    setSessionToken('');
    localStorage.removeItem('cursor_session_token');
    setResult('🗑️ 已清除保存的 Token');
    setResultType('info');
  };

  // 开始认证流程
  const handleStartAuth = async () => {
    if (!sessionToken.trim()) {
      setResult('❌ 请先输入 Session Token！');
      setResultType('error');
      return;
    }

    setIsAuthStarting(true);
    setResult('正在初始化认证流程...');
    setResultType('info');

    try {
      const { codeVerifier, codeChallenge } = await generatePKCEPair();
      const uuid = generateUUID();
      const clientLoginUrl = `https://www.cursor.com/cn/loginDeepControl?challenge=${codeChallenge}&uuid=${uuid}&mode=login`;

      setAuthInfo({ uuid, codeVerifier, clientLoginUrl });
      
      // 打开弹窗而不是新标签
      const width = 500;
      const height = 600;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;
      window.open(
        clientLoginUrl, 
        'CursorAuth',
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes,resizable=yes`
      );

      setResult('✅ 认证流程已启动！\n\n请在弹窗中点击 "Yes, Log In"，然后返回点击 "获取 Token" 按钮');
      setResultType('success');
    } catch (error) {
      setResult(`❌ 初始化失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setResultType('error');
    } finally {
      setIsAuthStarting(false);
    }
  };

  // 轮询获取Token
  const handlePollToken = async () => {
    if (!authInfo) {
      setResult('❌ 请先点击 "开始认证"');
      setResultType('error');
      return;
    }

    setIsPolling(true);
    setResult('正在轮询获取 Token，请稍候...\n\n确保已点击登录');
    setResultType('info');

    try {
      const result = await pollAuthStatus(authInfo.uuid, authInfo.codeVerifier);
      setAuthResult(result);
      setResult(`✅ Token 获取成功！\n\n请查看下方详细信息`);
      setResultType('success');
    } catch (error) {
      setResult(`❌ 获取失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setResultType('error');
    } finally {
      setIsPolling(false);
    }
  };

  // 轮询认证状态
  const pollAuthStatus = async (uuid: string, verifier: string, maxAttempts = 20): Promise<AuthResult> => {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`/api/cursor?uuid=${uuid}&verifier=${verifier}`);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const accessToken = data.accessToken;
        const authId = data.authId || '';

        if (accessToken) {
          let userId = '';
          if (authId.includes('|')) {
            userId = authId.split('|')[1];
          }
          return { userId, accessToken };
        }

        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw new Error(`轮询失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    throw new Error('轮询超时，请确保已点击登录按钮');
  };

  // 复制Token
  const handleCopyToken = async () => {
    if (!authResult?.accessToken) return;

    try {
      await navigator.clipboard.writeText(authResult.accessToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* 标题卡片 */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Cursor Token 获取器
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            快速安全地获取您的 Cursor Access Token
          </p>
        </div>

        <Card className="shadow-2xl border-2">
          <CardHeader className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Rocket className="h-6 w-6" />
              认证配置
            </CardTitle>
            <CardDescription className="text-blue-50">
              输入您的 Session Token 开始获取流程
            </CardDescription>
          </CardHeader>

          <CardContent className="mt-6 space-y-6">
            {/* Session Token 输入 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <span className="text-blue-600 dark:text-blue-400">🔑</span>
                  Session Token
                </label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowHelp(!showHelp)}
                    className="h-8 text-xs"
                  >
                    <HelpCircle className="h-3 w-3 mr-1" />
                    如何获取？
                  </Button>
                  {sessionToken && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleClearToken}
                      className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      清除
                    </Button>
                  )}
                </div>
              </div>

              <div className="relative">
                <Input
                  type="text"
                  placeholder="粘贴您的 WorkosCursorSessionToken"
                  value={sessionToken}
                  onChange={(e) => handleTokenChange(e.target.value)}
                  className="font-mono text-sm h-12 border-2 focus:border-blue-500 transition-colors pr-20"
                />
                {sessionToken && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full font-semibold">
                      已保存
                    </span>
                  </div>
                )}
              </div>

              {showHelp && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-lg p-4 space-y-3 animate-in slide-in-from-top duration-200">
                  <div className="flex items-start gap-2">
                    <HelpCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2 text-sm">
                      <p className="font-bold text-amber-900 dark:text-amber-100">
                        📝 获取 WorkosCursorSessionToken 的步骤：
                      </p>
                      <div className="mb-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border border-purple-200 dark:border-purple-800 rounded-lg">
                        <p className="text-sm font-semibold text-purple-900 dark:text-purple-100 mb-2">
                          🚀 快速方法 - 使用书签工具：
                        </p>
                        <a 
                          href="/bookmarklet.html" 
                          target="_blank"
                          className="inline-block px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg text-sm font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg"
                        >
                          📖 获取一键复制书签工具
                        </a>
                        <p className="text-xs text-purple-700 dark:text-purple-300 mt-2">
                          拖拽书签到浏览器，在 cursor.com 一键获取
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
                        📋 手动获取方法：
                      </p>
                      <ol className="list-decimal list-inside space-y-2 text-amber-800 dark:text-amber-200">
                        <li>
                          访问 <a href="https://cursor.com" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-amber-600">cursor.com</a> 并登录
                        </li>
                        <li>按 <kbd className="px-2 py-1 bg-amber-200 dark:bg-amber-800 rounded font-mono text-xs">F12</kbd> 打开开发者工具</li>
                        <li>切换到 <strong>Application</strong> 或 <strong>存储</strong> 标签页</li>
                        <li>在左侧展开 <strong>Cookies</strong> → <strong>https://cursor.com</strong></li>
                        <li>找到名为 <code className="bg-amber-200 dark:bg-amber-800 px-1 rounded">WorkosCursorSessionToken</code> 的项</li>
                        <li>双击其值进行复制，然后粘贴到上方输入框</li>
                      </ol>
                      <div className="mt-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded border border-amber-300 dark:border-amber-700">
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          💾 <strong>自动保存：</strong>输入后会自动保存到本地，下次访问无需重新输入
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                💡 提示：Token 会自动保存到浏览器本地存储，仅在您的设备上
              </p>
            </div>

            {/* 操作按钮 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                onClick={handleStartAuth}
                disabled={isAuthStarting || !sessionToken.trim()}
                className="h-14 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold text-base shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50"
                size="lg"
              >
                <Rocket className="mr-2 h-5 w-5" />
                {isAuthStarting ? '正在初始化...' : '1️⃣ 开始认证'}
              </Button>
              
              <Button
                onClick={handlePollToken}
                disabled={isPolling || !authInfo}
                className={`h-14 font-semibold text-base shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50 ${
                  authInfo 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white' 
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
                size="lg"
              >
                <Target className="mr-2 h-5 w-5" />
                {isPolling ? '正在获取...' : '2️⃣ 获取 Token'}
              </Button>
            </div>

            {/* 使用步骤 */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="h-6 w-6 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-lg text-blue-900 dark:text-blue-100 mb-3">
                    📋 使用步骤
                  </h3>
                  <div className="grid gap-3">
                    <div className="flex items-start gap-3 bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">输入您的 <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">WorkosCursorSessionToken</code></p>
                    </div>
                    <div className="flex items-start gap-3 bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">点击 "开始认证"，会弹出授权窗口</p>
                    </div>
                    <div className="flex items-start gap-3 bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">在弹窗中点击 "Yes, Log In" 授权</p>
                    </div>
                    <div className="flex items-start gap-3 bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">返回本页面，点击 "获取 Token" 自动获取</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 结果显示区域 */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <span className="text-purple-600 dark:text-purple-400">📊</span>
                执行状态
              </label>
              <div
                className={`
                  p-5 rounded-lg border-2 min-h-[120px] font-mono text-sm whitespace-pre-wrap shadow-inner transition-all duration-200
                  ${resultType === 'success' ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300 text-green-900 dark:from-green-900/20 dark:to-emerald-900/20 dark:border-green-700 dark:text-green-100' : ''}
                  ${resultType === 'error' ? 'bg-gradient-to-br from-red-50 to-rose-50 border-red-300 text-red-900 dark:from-red-900/20 dark:to-rose-900/20 dark:border-red-700 dark:text-red-100' : ''}
                  ${resultType === 'info' ? 'bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300 text-gray-900 dark:from-gray-800 dark:to-slate-800 dark:border-gray-600 dark:text-gray-100' : ''}
                `}
              >
                {result}
              </div>
            </div>

            {/* Token 详细信息 */}
            {authResult && (
              <div className="animate-in slide-in-from-bottom duration-500">
                <Card className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-900/30 dark:via-emerald-900/30 dark:to-teal-900/30 border-2 border-green-400 dark:border-green-700 shadow-xl">
                  <CardContent className="pt-6 space-y-5">
                    <div className="flex items-center gap-3 text-green-700 dark:text-green-300 pb-3 border-b-2 border-green-200 dark:border-green-800">
                      <CheckCircle2 className="h-7 w-7" />
                      <h3 className="font-bold text-xl">🎉 Token 获取成功！</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-white/80 dark:bg-gray-900/50 rounded-lg p-4 border border-green-200 dark:border-green-800">
                        <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                          👤 User ID
                        </label>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-300 dark:border-gray-600 text-sm font-mono break-all">
                          {authResult.userId || '未提供'}
                        </div>
                      </div>

                      <div className="bg-white/80 dark:bg-gray-900/50 rounded-lg p-4 border border-green-200 dark:border-green-800">
                        <label className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                          🔑 Access Token
                        </label>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-300 dark:border-gray-600 text-xs font-mono break-all max-h-40 overflow-y-auto">
                          {authResult.accessToken}
                        </div>
                      </div>

                      <Button
                        onClick={handleCopyToken}
                        className="w-full h-12 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold shadow-lg transition-all duration-200 hover:shadow-xl"
                        size="lg"
                      >
                        {copied ? (
                          <>
                            <CheckCircle2 className="mr-2 h-5 w-5" />
                            ✅ 已复制到剪贴板！
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-5 w-5" />
                            📋 复制 Access Token
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 页脚 */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 space-y-2 pb-4">
          <p>
            由 <span className="font-semibold text-blue-600 dark:text-blue-400">Next.js</span> + 
            <span className="font-semibold text-blue-600 dark:text-blue-400"> TypeScript</span> + 
            <span className="font-semibold text-blue-600 dark:text-blue-400"> TailwindCSS</span> + 
            <span className="font-semibold text-blue-600 dark:text-blue-400"> shadcn/ui</span> 强力驱动
          </p>
          <p className="text-xs">
            🔒 您的 Token 仅在本地浏览器中处理，完全安全
          </p>
        </div>
      </div>
    </main>
  );
}
