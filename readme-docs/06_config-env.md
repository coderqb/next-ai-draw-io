# 06 配置与环境变量

## 1. 说明

环境变量基线来自 `env.example`。本项目环境变量较多，主要分为：

- AI Provider 配置
- 可观测配置
- 访问控制与配额配置
- draw.io / 部署配置
- 校验与输入处理配置

## 2. 最小可运行配置

### 2.1 最常见：OpenAI

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4o
OPENAI_API_KEY=sk-...
```

### 2.2 Bedrock

```env
AI_PROVIDER=bedrock
AI_MODEL=global.anthropic.claude-sonnet-4-5-20250929-v1:0
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

### 2.3 本地 Ollama

```env
AI_PROVIDER=ollama
AI_MODEL=qwen3:latest
OLLAMA_BASE_URL=http://127.0.0.1:11434/api
```

## 3. 核心公共变量

### 3.1 AI 选择

- `AI_PROVIDER`：当前默认 provider
- `AI_MODEL`：当前默认模型 ID
- `TEMPERATURE`：可选，控制生成随机性

### 3.2 draw.io

- `NEXT_PUBLIC_DRAWIO_BASE_URL`：draw.io 嵌入地址，默认 `https://embed.diagrams.net`

### 3.3 部署路径

- `NEXT_PUBLIC_BASE_PATH`：子目录部署前缀

## 4. Provider 分组

### 4.1 OpenAI 兼容类

这类 provider 大都通过 OpenAI-compatible 协议接入：

- `openai`
- `azure`
- `siliconflow`
- `sglang`
- `glm`
- `qwen`
- `kimi`
- `qiniu`
- `novita`

常见变量：

- `*_API_KEY`
- `*_BASE_URL`

### 4.2 Anthropic / Bedrock / Google 系

- `ANTHROPIC_API_KEY`
- `ANTHROPIC_BASE_URL`
- `AWS_REGION`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `GOOGLE_GENERATIVE_AI_API_KEY`
- `GOOGLE_BASE_URL`
- `GOOGLE_VERTEX_API_KEY`
- `GOOGLE_VERTEX_BASE_URL`

### 4.3 聚合与平台代理

- `OPENROUTER_API_KEY`
- `OPENROUTER_BASE_URL`
- `AI_GATEWAY_API_KEY`
- `AI_GATEWAY_BASE_URL`
- `MODELSCOPE_API_KEY`
- `MODELSCOPE_BASE_URL`
- `DOUBAO_API_KEY`
- `DOUBAO_BASE_URL`
- `MINIMAX_API_KEY`
- `MINIMAX_BASE_URL`

## 5. 推理与思考相关变量

不同 provider 支持不同的 reasoning / thinking 参数：

- `OPENAI_REASONING_EFFORT`
- `OPENAI_REASONING_SUMMARY`
- `ANTHROPIC_THINKING_TYPE`
- `ANTHROPIC_THINKING_BUDGET_TOKENS`
- `GOOGLE_THINKING_BUDGET`
- `GOOGLE_THINKING_LEVEL`
- `GOOGLE_VERTEX_THINKING_BUDGET`
- `GOOGLE_VERTEX_THINKING_LEVEL`
- `AZURE_REASONING_EFFORT`
- `AZURE_REASONING_SUMMARY`
- `BEDROCK_REASONING_BUDGET_TOKENS`
- `BEDROCK_REASONING_EFFORT`
- `OLLAMA_ENABLE_THINKING`

维护提示：新增 provider 的 reasoning 参数时，要同步补到 `lib/ai-providers.ts`。

## 6. 服务端模型配置

### 6.1 使用 JSON 字符串

- `AI_MODELS_CONFIG`

适用于云部署，直接写入一段 JSON 字符串。

### 6.2 使用配置文件

- `AI_MODELS_CONFIG_PATH`

默认读取项目根目录 `ai-models.json`。

### 6.3 设计目的

允许管理员预置多个服务端模型，终端用户无需输入个人 API Key 即可使用。

## 7. 访问控制与配额

### 7.1 访问控制

- `ACCESS_CODE_LIST`：逗号分隔的访问码列表

### 7.2 服务端配额

当前代码中前端会读取以下限制项：

- `DAILY_REQUEST_LIMIT`
- `DAILY_TOKEN_LIMIT`
- `TPM_LIMIT`

同时，服务端 quota 是否真正启用，还取决于 DynamoDB 配置是否完成。

相关逻辑位于 `lib/dynamo-quota-manager.ts`。

## 8. Langfuse 观测

- `LANGFUSE_PUBLIC_KEY`
- `LANGFUSE_SECRET_KEY`
- `LANGFUSE_BASEURL`

用途：

- 记录 trace
- 记录用户反馈
- 记录图表保存行为

若不配置，相关日志接口会优雅降级。

## 9. 输入处理与安全

- `ENABLE_PDF_INPUT`：是否启用 PDF 输入
- `NEXT_PUBLIC_MAX_EXTRACTED_CHARS`：PDF / 文本提取最大字符数
- `ALLOW_PRIVATE_URLS`：是否允许私网 URL
- `VALIDATION_TIMEOUT`：图表视觉校验超时
- `ENABLE_VLM_VALIDATION`：是否启用 VLM 校验

## 10. 自托管与 UI 提示

- `NEXT_PUBLIC_SELFHOSTED=true`

作用：

- 让前端在 429 等限制场景下展示更适合自托管用户的话术

## 11. Electron / 特殊部署关注点

Electron 模式下，draw.io 可能使用本地打包资源而不是公网 `embed.diagrams.net`。因此：

- 不要假设运行环境一定有公网访问能力
- 新增依赖 draw.io 地址的逻辑时，需要考虑桌面端与离线部署

## 12. 推荐配置维护流程

当新增或修改环境变量时，应同步：

1. 更新 `env.example`
2. 更新对外 README / `docs/*`
3. 更新 `readme-docs/06_config-env.md`
4. 检查默认值是否在代码中一致
5. 检查 Electron / Docker / Cloudflare 是否受影响
