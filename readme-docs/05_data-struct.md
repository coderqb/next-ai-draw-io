# 05 数据结构

## 1. 说明

本项目数据以“浏览器端持久化 + 运行时请求结构”为主，没有传统业务数据库。核心数据结构分为：

- 会话数据
- 模板数据
- 模型配置数据
- 本地偏好与配额数据
- API 请求/响应结构

## 2. 会话数据 `ChatSession`

定义位置：`lib/session-storage.ts`

```ts
interface ChatSession {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: StoredMessage[]
  xmlSnapshots: [number, string][]
  diagramXml: string
  thumbnailDataUrl?: string
  diagramHistory?: { svg: string; xml: string }[]
}
```

字段说明：

- `id`：会话唯一标识
- `title`：会话标题，通常从消息自动提取
- `messages`：聊天消息数组
- `xmlSnapshots`：按消息位置保存的 XML 快照
- `diagramXml`：当前图表 XML
- `thumbnailDataUrl`：会话列表缩略图
- `diagramHistory`：图表编辑历史，可恢复旧版本

## 3. 消息数据 `StoredMessage`

定义位置：`lib/session-storage.ts`

```ts
interface StoredMessage {
  id: string
  role: "user" | "assistant" | "system"
  parts: Array<{ type: string; [key: string]: unknown }>
}
```

说明：

- 采用分片 `parts` 形式，兼容文本、工具调用、文件内容等
- 前端会对消息做 sanitize，避免异常结构写入 IndexedDB

## 4. 会话元数据 `SessionMetadata`

```ts
interface SessionMetadata {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messageCount: number
  hasDiagram: boolean
  thumbnailDataUrl?: string
}
```

用途：

- 会话列表只读取元数据，避免一次性加载完整消息与 XML

## 5. 模板数据 `Template`

定义位置：`lib/template-storage.ts`

```ts
interface Template {
  id: string
  title: string
  prompt: string
  description?: string
  createdAt: number
  updatedAt: number
  clickCount: number
  runCount: number
  lastUsedAt: number
  pinned: boolean
}
```

说明：

- `clickCount`：模板被点开的次数
- `runCount`：模板实际被执行的次数
- `pinned`：是否置顶

## 6. 模型配置数据

### 6.1 服务端模型配置

定义位置：`lib/server-model-config.ts`

原始结构：

```json
{
  "providers": [
    {
      "name": "OpenAI Production",
      "provider": "openai",
      "models": ["gpt-4o", "gpt-4.1"],
      "apiKeyEnv": "OPENAI_API_KEY",
      "baseUrlEnv": "OPENAI_BASE_URL",
      "default": true
    }
  ]
}
```

字段说明：

- `name`：展示名称，也用于 slug 化生成服务端模型 ID
- `provider`：provider 名
- `models`：该 provider 可选模型列表
- `apiKeyEnv`：可自定义 API Key 环境变量名，也可配置成数组实现多 key 轮询
- `baseUrlEnv`：可自定义 base URL 环境变量名
- `default`：标记该 provider 第一项模型为默认模型

### 6.2 展平后的服务端模型

```ts
interface FlattenedServerModel {
  id: string
  modelId: string
  provider: ProviderName
  providerLabel: string
  isDefault: boolean
  apiKeyEnv?: string | string[]
  baseUrlEnv?: string
}
```

## 7. 本地存储键

定义位置：`lib/storage.ts`

### 7.1 配额相关

- `next-ai-draw-io-request-count`
- `next-ai-draw-io-request-date`
- `next-ai-draw-io-token-count`
- `next-ai-draw-io-token-date`
- `next-ai-draw-io-tpm-count`
- `next-ai-draw-io-tpm-minute`

### 7.2 用户设置

- `next-ai-draw-io-access-code`
- `next-ai-draw-io-access-code-required`
- `next-ai-draw-io-ai-provider`
- `next-ai-draw-io-ai-base-url`
- `next-ai-draw-io-ai-api-key`
- `next-ai-draw-io-ai-model`
- `next-ai-draw-io-model-configs`
- `next-ai-draw-io-selected-model-id`
- `next-ai-draw-io-send-shortcut`
- `next-ai-draw-io-vlm-validation-enabled`
- `next-ai-draw-io-custom-system-message`

### 7.3 UI 状态

- `next-ai-draw-io-show-recent-chats`
- `next-ai-draw-io-show-my-templates`
- `next-ai-draw-io-show-quick-examples`

### 7.4 额外运行时存储

代码中还使用了未集中到 `STORAGE_KEYS` 的键：

- `next-ai-draw-io-session-id`：Langfuse / 页面会话 ID
- `next-ai-draw-io-input`：输入框草稿，存于 `sessionStorage`
- `next-ai-draw-io-locale`：用户保存的语言
- `drawio-theme`：draw.io UI 主题
- `next-ai-draw-io-dark-mode`：深色模式开关

后续如新增 key，建议尽可能并入集中定义，减少散落。

## 8. Diagram History 结构

在 `DiagramProvider` 和 `ChatSession` 中使用：

```ts
{ svg: string; xml: string }[]
```

用途：

- 保存用户主动导出后的图表版本
- 允许通过历史弹窗恢复旧版本

## 9. API 相关结构

### 9.1 图表校验结果

定义位置：`lib/validation-schema.ts`

逻辑结构可概括为：

```ts
interface ValidationResult {
  valid: boolean
  issues: string[]
  suggestions: string[]
}
```

### 9.2 文件处理结构 `FileData`

定义位置：`lib/use-file-processor.tsx`

```ts
interface FileData {
  text: string
  charCount: number
  isExtracting: boolean
}
```

## 10. IndexedDB 设计

### 10.1 会话库

- 数据库名：`next-ai-drawio`
- 版本：`2`
- Store：`sessions`
- 索引：`by-updated`

### 10.2 模板库

- 数据库名：`next-ai-drawio-templates`
- 版本：`1`
- Store：`templates`
- 索引：`by-updated`、`by-pinned`、`by-run-count`、`by-last-used`

注意：`lib/session-storage.ts` 在升级逻辑里也兼容创建 `templates` store，用于处理历史版本迁移。

## 11. 数据结构维护建议

- 任何持久化结构变更，优先考虑兼容旧数据
- IndexedDB version 升级必须带迁移逻辑
- Storage key 一旦外发使用，不要轻易改名
- API 响应结构变更时，先检查前端消费方再改文档
