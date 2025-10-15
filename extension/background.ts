// Background Service Worker for Chrome Extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('Cursor Token 获取器已安装');
});

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCookie') {
    chrome.cookies.get({
      url: 'https://cursor.com',
      name: 'WorkosCursorSessionToken'
    }, (cookie) => {
      if (cookie) {
        sendResponse({ success: true, value: cookie.value });
      } else {
        sendResponse({ success: false, error: '未找到 Cookie' });
      }
    });
    return true; // 保持消息通道开放
  }
});

// 可选：监听 Cookie 变化
chrome.cookies.onChanged.addListener((changeInfo) => {
  if (changeInfo.cookie.name === 'WorkosCursorSessionToken' && 
      changeInfo.cookie.domain.includes('cursor.com')) {
    console.log('Session Token 已更新');
  }
});
