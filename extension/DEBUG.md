# 调试指南

## 如何查看调试信息

1. 在 Chrome 中访问 `chrome://extensions/`
2. 找到 "Cursor Token 获取器"
3. 点击 "检查视图" → "popup.html"
4. 查看 Console 标签页

## 关键日志

查找以下日志：

```
[Step 1] Reading cookie from cursor.com...
[Step 1] Cookies found: 1
[Step 1] Session token retrieved successfully

[Step 2] Generating PKCE pair...
[Step 2] UUID: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
[Step 2] Auth URL: https://www.cursor.com/cn/loginDeepControl?...

[Step 3] Opening auth window...
[Step 3] Auth window opened, ID: xxx

[Poll Attempt 1/30] Requesting token...
[Poll Attempt 1] Response status: 200
[Poll Attempt 1] Response data: {...}
```

## 常见问题

### 1. Cookie 读取失败
- 确保已访问 cursor.com 并登录
- 检查 Cookie 是否存在

### 2. 轮询一直没有 Token
- 检查是否点击了 "Yes, Log In"
- 查看 API 响应数据
- 网络问题导致请求失败

### 3. 窗口关闭但没有继续
- 检查窗口 ID 是否正确
- 查看是否有错误日志
