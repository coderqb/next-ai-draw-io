# 04 API 协议

## 1. 总览

当前服务端接口全部位于 `app/api/*`，主要职责分为四类：

- AI 聊天与图表生成
- 模型与配置管理
- 输入内容处理
- 观测、反馈、访问控制

## 2. 接口列表

| 路径 | 方法 | 作用 |
| --- | --- | --- |
| `/api/chat` | `POST` | 主聊天接口，流式生成/编辑图表 |
| `/api/config` | `GET` | 获取访问码与配额配置 |
| `/api/server-models` | `GET` | 获取服务端可选模型列表 |
| `/api/validate-model` | `POST` | 校验 provider/model 连接是否可用 |
| `/api/validate-diagram` | `POST` | 用视觉模型校验图表质量 |
| `/api/parse-url` | `POST` | 提取网页正文并转 Markdown |
| `/api/log-feedback` | `POST` | 记录用户反馈 |
| `/api/log-save` | `POST` | 记录图表保存行为 |
| `/api/verify-access-code` | `POST` | 校验访问码 |

## 3. `/api/chat`

### 3.1 作用

这是项目最核心的接口，负责：

- 校验访问码
- 解析当前模型
- 读取当前图表 XML 上下文
- 拼接系统提示词与自定义提示词
- 校验文件输入
- 调用大模型并以流方式返回前端可消费的消息事件

### 3.2 请求头

- `x-access-code`：可选；当启用访问码时必填
- `x-selected-model-id`：可选；指定客户端当前选择模型，支持 `server:*` 形式的服务端模型 ID

### 3.3 请求体

当前代码中明确使用的字段包括：

```json
{
  "messages": [],
  "xml": "<mxfile>...</mxfile>",
  "previousXml": "<mxfile>...</mxfile>",
  "sessionId": "session-xxx",
  "customSystemMessage": "额外系统指令"
}
```

字段说明：

- `messages`：聊天历史与当前输入，供 `convertToModelMessages` 转换
- `xml`：当前图表 XML
- `previousXml`：上一版图表 XML，用于差异上下文
- `sessionId`：Langfuse 和会话关联标识
- `customSystemMessage`：用户在设置中填写的附加系统提示词，长度会被裁剪

### 3.4 响应

响应不是普通 JSON，而是 Vercel AI SDK 的流式 UI Message Response。前端通过 `useChat` 消费。

流中常见事件包括：

- 文本片段
- 工具调用开始
- 工具输入增量
- 工具输入完成
- 完成事件

### 3.5 行为特征

- 支持 access code 校验
- 支持 prompt caching（部分 provider）
- 支持服务端 quota 检查
- 支持历史 XML 占位替换优化 token
- 支持图片文件输入
- 支持缓存命中时直接返回预构造的流响应

## 4. `/api/config`

### 4.1 方法

- `GET`

### 4.2 响应

```json
{
  "accessCodeRequired": true,
  "dailyRequestLimit": 0,
  "dailyTokenLimit": 0,
  "tpmLimit": 0
}
```

说明：

- `0` 通常表示未启用对应限制
- 前端用于显示访问控制与配额提示

## 5. `/api/server-models`

### 5.1 方法

- `GET`

### 5.2 响应

```json
{
  "models": [
    {
      "id": "server:openai-production:gpt-4o",
      "modelId": "gpt-4o",
      "provider": "openai",
      "providerLabel": "OpenAI Production",
      "isDefault": true
    }
  ],
  "hasConfig": true
}
```

### 5.3 说明

- 数据来源优先级：`AI_MODELS_CONFIG` > `ai-models.json`
- `id` 使用 `server:<slugified-name>:<modelId>` 规则

## 6. `/api/validate-model`

### 6.1 作用

用于模型配置弹窗中的“连通性校验”。

### 6.2 请求体

```json
{
  "provider": "openai",
  "apiKey": "sk-xxx",
  "baseUrl": "https://api.openai.com/v1",
  "modelId": "gpt-4o"
}
```

针对特殊 provider 还支持：

- `awsAccessKeyId`
- `awsSecretAccessKey`
- `awsRegion`
- `vertexApiKey`

### 6.3 响应

成功：

```json
{
  "valid": true,
  "responseTime": 1234
}
```

失败：

```json
{
  "valid": false,
  "error": "Invalid API key"
}
```

注意：失败场景大多仍返回 HTTP `200`，便于前端直接读取业务错误信息。

### 6.4 安全点

- 对 `baseUrl` 做 SSRF 私网校验
- 根据 provider 要求校验证书/凭证字段完整性

## 7. `/api/validate-diagram`

### 7.1 作用

对生成后的图表截图做视觉质量分析，帮助判断：

- 是否可读
- 是否遮挡
- 是否布局混乱
- 是否存在明显结构问题

### 7.2 请求体

```json
{
  "imageData": "data:image/png;base64,...",
  "sessionId": "session-xxx"
}
```

### 7.3 响应形式

返回 `text/plain` 的流文本，内容为 JSON 字符串，以兼容前端 `useObject` 消费方式。

示意：

```json
{
  "valid": true,
  "issues": [],
  "suggestions": []
}
```

### 7.4 兜底逻辑

以下场景会直接返回默认“有效”结果：

- `ENABLE_VLM_VALIDATION=false`
- 未配置可用视觉模型
- 校验过程发生异常但系统选择降级

## 8. `/api/parse-url`

### 8.1 作用

抓取网页正文并转换成 Markdown，供聊天上下文使用。

### 8.2 请求体

```json
{
  "url": "https://example.com/article"
}
```

### 8.3 成功响应

```json
{
  "title": "Article Title",
  "content": "# Markdown content",
  "charCount": 10240
}
```

### 8.4 失败场景

- URL 缺失或格式非法
- 私网/内网 URL 被 SSRF 规则拦截
- 内容为 PDF URL
- 正文抽取失败
- 内容超过长度上限

## 9. `/api/log-feedback`

### 9.1 请求体

```json
{
  "messageId": "msg_xxx",
  "feedback": "good",
  "sessionId": "session-xxx"
}
```

### 9.2 说明

- `feedback` 只接受 `good` / `bad`
- 若未启用 Langfuse，接口返回成功但 `logged=false`
- 若没有 `sessionId`，为避免串错 trace，不会落库

## 10. `/api/log-save`

### 10.1 请求体

```json
{
  "filename": "diagram",
  "format": "drawio",
  "sessionId": "session-xxx"
}
```

### 10.2 说明

- `format` 当前接受 `drawio`、`png`、`svg`
- 主要用于在 Langfuse 中标记“用户是否真的保存了图表”

## 11. `/api/verify-access-code`

### 11.1 请求头

- `x-access-code`

### 11.2 返回

成功：

```json
{
  "valid": true,
  "message": "Access code is valid"
}
```

失败：

```json
{
  "valid": false,
  "message": "Invalid access code"
}
```

## 12. 接口维护注意点

- `/api/chat` 和 `/api/validate-model` 均涉及 provider 扩展，新增 provider 时要双处同步
- 涉及 `baseUrl` 的接口都应复用 SSRF 防护逻辑
- 任何新增请求头或请求字段，都应同步更新前端发起处和本文档
