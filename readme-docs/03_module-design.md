# 03 模块设计

## 1. 总体架构

项目可理解为四层：

1. 表现层：`app/` + `components/`
2. 状态协调层：`contexts/` + `hooks/`
3. 领域逻辑层：`lib/`
4. 扩展运行层：`electron/` + `packages/mcp-server/`

其中主线是“聊天驱动图表编辑”。

## 2. 主应用模块划分

### 2.1 页面层

- `app/[lang]/layout.tsx`
  - 注入国际化字典
  - 注入 `DiagramProvider`
  - 生成 metadata / structured data
- `app/[lang]/page.tsx`
  - 负责布局编排
  - 左侧 draw.io，右侧 `ChatPanel`

### 2.2 图表上下文层

`contexts/diagram-context.tsx` 是项目最关键的共享状态中心之一，负责：

- 保存当前图表 XML
- 保存最新 SVG
- 管理图表历史
- 与 `react-drawio` 建立交互
- 处理导出、加载、保存
- 负责基础 XML 校验与修复

该上下文是 UI 与 draw.io 实例之间的唯一稳定桥梁。

### 2.3 聊天面板层

`components/chat-panel.tsx` 是第二个核心枢纽，负责串联：

- `useChat` 流式对话
- 模型配置
- 文件处理
- URL 解析
- 会话恢复
- 配额检测
- VLM 校验
- 图表导出与历史入库

它不是简单 UI 组件，而是前端业务编排中心。

## 3. Hooks 分工

### 3.1 `hooks/use-diagram-tool-handlers.ts`

负责把 AI 工具调用结果映射为前端图表动作，例如：

- 展示新 XML
- 编辑当前 XML
- 处理工具错误

### 3.2 `hooks/use-session-manager.ts`

负责聊天会话生命周期：

- 创建空会话
- 恢复历史会话
- 保存消息快照
- 更新缩略图与 diagram history

### 3.3 `hooks/use-model-config.ts`

负责：

- 本地模型配置管理
- 读取服务端模型列表
- 当前选中模型解析
- 客户端 provider/baseURL/apiKey 配置

### 3.4 `hooks/use-validate-diagram.ts`

负责调用 `/api/validate-diagram`，在图表生成后做视觉质量检查。

## 4. `lib` 领域模块设计

### 4.1 模型接入

- `lib/ai-providers.ts`
  - provider 抽象入口
  - baseURL / apiKey 解析
  - reasoning 选项拼装
  - prompt caching / image input / validation model 判定

- `lib/types/model-config.ts`
  - 多模型配置结构定义
  - provider 元信息

- `lib/server-model-config.ts`
  - 读取 `AI_MODELS_CONFIG` 或 `ai-models.json`
  - 展平服务端模型列表

### 4.2 图表处理

- `lib/utils.ts`
  - XML 格式化
  - mxCell 提取与替换
  - 图操作应用
  - XML 自动修复
  - 合法性校验

- `lib/chat-helpers.ts`
  - 历史消息瘦身
  - 文件 parts 校验
  - minimal diagram 判定

- `lib/cached-responses.ts`
  - 根据 prompt / XML 特征命中缓存图表结果

### 4.3 可观测与配额

- `lib/langfuse.ts`：观测埋点与 trace 包装
- `lib/dynamo-quota-manager.ts`：服务端配额统计
- `lib/use-quota-manager.tsx`：前端配额反馈与引导

### 4.4 输入处理

- `lib/pdf-utils.ts`：PDF / 文本提取
- `lib/url-utils.ts`：URL 结构辅助
- `lib/ssrf-protection.ts`：私网地址访问保护

### 4.5 存储

- `lib/session-storage.ts`：聊天会话 IndexedDB
- `lib/template-storage.ts`：模板 IndexedDB
- `lib/storage.ts`：localStorage key 集中定义

## 5. API 模块设计

### 5.1 `/api/chat`

系统核心接口，职责最大：

- 校验访问码
- 解析模型选择与 provider 覆盖
- 拼装系统提示词
- 加入当前/上一次 XML 上下文
- 处理文件输入
- 配额检查
- 调用模型并流式返回工具调用结果
- 记录 Langfuse trace 与 token usage

### 5.2 辅助接口

- `/api/config`：下发前端基础配置
- `/api/server-models`：下发服务端模型列表
- `/api/validate-model`：测试模型连接可用性
- `/api/validate-diagram`：VLM 视觉校验
- `/api/parse-url`：提取文章正文
- `/api/log-feedback`：记录用户好坏反馈
- `/api/log-save`：记录用户保存图表动作
- `/api/verify-access-code`：校验访问码

## 6. 端到端主流程

### 6.1 图表生成流程

```text
用户输入 Prompt
  -> ChatPanel 收集消息/文件/XML
  -> /api/chat
  -> getSystemPrompt + getAIModel
  -> AI 流式输出工具调用
  -> useDiagramToolHandlers
  -> DiagramProvider.loadDiagram / exportDiagram
  -> 会话与历史持久化
```

### 6.2 图表校验流程

```text
图表生成完成
  -> DiagramProvider 导出 PNG
  -> /api/validate-diagram
  -> 视觉模型分析
  -> 前端展示 ValidationCard
```

### 6.3 URL 内容导入流程

```text
用户输入 URL
  -> /api/parse-url
  -> article-extractor 抽正文
  -> turndown 转 Markdown
  -> 作为上下文回注到聊天请求
```

## 7. Electron 模块设计

`electron/` 与 Web 主应用保持“宿主 + 被嵌入应用”关系：

- 主进程负责窗口、菜单、代理、Next 服务、配置预设
- preload 暴露安全桥接能力
- settings 页面负责桌面端专有配置

这样可以复用绝大多数 Web 代码，同时把桌面端特殊能力隔离在单独目录中。

## 8. MCP Server 模块设计

`packages/mcp-server/` 独立于 Web 主应用，面向“AI 代理直接操作图表”的场景。

核心能力：

- 启动本地 HTTP 服务与浏览器预览页
- 通过 MCP 工具暴露图表创建/编辑/导出能力
- 保存历史版本
- 校验 XML

该子包本质上复用了 draw.io XML 的领域模型，但不依赖 Web 聊天页面。

## 9. 设计特征总结

当前架构的优点：

- 前端与 AI 逻辑边界相对清楚
- Web、Electron、MCP 三种运行形态可以共享核心图表知识
- Provider 扩展点集中，维护成本可控

当前架构的注意点：

- `components/chat-panel.tsx` 业务编排较重，是后续复杂度风险点
- `lib/utils.ts` 体量较大，是图表规则的单点核心
- 浏览器端存储较多，未来若引入账号体系需要整体重构持久化方式
