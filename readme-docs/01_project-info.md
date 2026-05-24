# 01 项目信息

## 1. 项目定位

`next-ai-draw-io` 是一个将 AI 对话能力与 `draw.io` 图编辑能力结合起来的应用。用户通过自然语言描述需求，系统调用大模型生成或修改 draw.io XML，再在嵌入式编辑器中实时呈现图表。

项目不是单纯的“文生图”，而是面向结构化图表编辑：

- 流程图
- 架构图
- 云资源拓扑图
- 时序/业务表达图
- 基于现有图表的增量修改

## 2. 核心价值

- 降低 draw.io XML 的使用门槛
- 让图表创建从“手工拖拽”转成“自然语言 + 可视化微调”
- 支持多 AI Provider，适配不同部署环境
- 同时覆盖 Web、Docker、自托管、Electron、本地代理/MCP 使用场景

## 3. 主要能力

根据当前代码与 README，已落地的主能力包括：

- AI 生成和修改 draw.io 图表
- 上传图片后辅助复刻图表
- 上传 PDF / 文本文件，抽取内容后生成图表
- 解析 URL 文章正文并转成 Markdown 供 AI 使用
- 图表历史记录与恢复
- 多模型配置与服务端模型下发
- 访问码控制
- 配额控制与限流提示
- VLM 图表校验
- Langfuse 观测与反馈记录
- Electron 桌面离线运行
- MCP Server 实时预览图表

## 4. 运行形态

### 4.1 Web 应用

主形态为 Next.js Web 应用。

- 页面入口：`app/[lang]/page.tsx`
- 语言路由：`/en`、`/zh`、`/ja`、`/zh-Hant`
- 主要 UI：左/中 draw.io 编辑区，右侧聊天与配置面板

### 4.2 Docker / 自托管

支持镜像运行与自定义环境变量部署，适合团队内部或私有网络使用。

### 4.3 Cloudflare / Vercel

已内置 OpenNext / Cloudflare 相关脚本，适合静态与边缘部署。

### 4.4 Electron 桌面端

提供本地桌面应用能力，重点解决：

- 本地启动
- 配置预设管理
- 离线 draw.io 资源使用
- 打包分发

### 4.5 MCP Server / Claude Plugin

项目同时提供：

- `packages/mcp-server`：供 Claude Desktop、Cursor、VS Code 等 MCP 客户端调用
- `packages/claude-plugin`：Claude Code 插件目录能力预留

## 5. 技术栈

### 5.1 前端

- `Next.js 16`
- `React 19`
- `TypeScript`
- `Tailwind CSS 4`
- `Radix UI`
- `react-drawio`
- `sonner`

### 5.2 AI / 模型接入

- `ai` / `@ai-sdk/react`
- `@ai-sdk/openai`
- `@ai-sdk/anthropic`
- `@ai-sdk/amazon-bedrock`
- `@ai-sdk/google`
- `@ai-sdk/google-vertex`
- `@ai-sdk/azure`
- `@ai-sdk/deepseek`
- `@ai-sdk/gateway`
- `ollama-ai-provider-v2`
- `@openrouter/ai-sdk-provider`

### 5.3 数据与浏览器存储

- `IndexedDB`：聊天会话、模板
- `localStorage`：偏好、模型设置、限流信息
- `sessionStorage`：草稿输入等临时状态

### 5.4 工程工具

- `Biome`
- `Vitest`
- `Playwright`
- `Electron`
- `esbuild`

## 6. 仓库结构概览

```text
app/                    Next.js 页面与 API 路由
components/             界面组件与聊天交互组件
contexts/               全局上下文（图表上下文）
hooks/                  业务 Hook
lib/                    核心业务逻辑与工具函数
docs/                   对外专题文档（中/英/日）
electron/               桌面端主进程、预加载与设置页
packages/mcp-server/    MCP Server 子包
packages/claude-plugin/ Claude Plugin 子包
public/                 静态资源与示例图
scripts/                构建、开发、测试辅助脚本
tests/                  单测与 E2E 测试
readme-docs/            内部工程文档
```

## 7. 关键目录说明

### 7.1 `app`

- `app/[lang]/page.tsx`：主编辑页
- `app/[lang]/layout.tsx`：多语言布局、元信息、Provider 装配
- `app/api/*`：服务端接口

### 7.2 `components`

包含：

- 聊天面板
- 消息展示
- 历史记录
- 模型配置
- 设置弹窗
- 模板管理
- 文件预览
- 图表保存

### 7.3 `lib`

是业务逻辑核心，负责：

- Provider 抽象
- prompt 组织
- XML 校验/修复/操作
- 配额控制
- Langfuse 追踪
- URL / PDF 处理
- 服务端模型配置解析

## 8. 国际化现状

运行时国际化配置位于：`lib/i18n/config.ts`。

当前支持：

- `en`
- `zh`
- `ja`
- `zh-Hant`

注意：对外文档目录使用 `docs/cn` 作为中文文档路径，而运行时路由使用 `zh`。这是当前仓库中的既有命名差异，维护时需注意不要混淆。

## 9. 用户操作主链路

典型链路如下：

1. 用户进入主页面
2. 嵌入式 draw.io 初始化
3. 用户输入 Prompt，必要时上传图片/PDF/文本/URL 内容
4. 前端将消息、当前 XML、模型配置发送到 `/api/chat`
5. 服务端构造系统提示词并流式调用模型
6. 模型通过工具调用返回 `display_diagram` / `edit_diagram` 类操作结果
7. 前端接收流并更新 draw.io
8. 图表导出 SVG/XML，写入历史与会话存储
9. 如启用 VLM 校验，则进行二次视觉校验与提示

## 10. 当前项目边界

项目当前关注点是“AI 辅助 draw.io 图表生产与编辑”，不负责：

- 多人协同编辑
- 服务端持久化业务数据库
- 用户账号体系
- 复杂权限中心
- 云端项目工作区管理

这些能力如需引入，需要在现有浏览器端存储模型基础上重新设计。
