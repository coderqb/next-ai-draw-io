# 08 测试说明

## 1. 测试体系概览

当前仓库已经具备两层测试：

- 单元测试：`Vitest`
- 端到端测试：`Playwright`

测试目录：

```text
tests/
  e2e/
  unit/
```

## 2. 单元测试

### 2.1 目录

- `tests/unit/ai-providers.test.ts`
- `tests/unit/cached-responses.test.ts`
- `tests/unit/chat-helpers.test.ts`
- `tests/unit/diagram-validator.test.ts`
- `tests/unit/server-model-config.test.ts`
- `tests/unit/template-storage.test.ts`
- `tests/unit/utils.test.ts`

### 2.2 主要覆盖点

- provider 解析与特殊行为
- 图表缓存命中逻辑
- 聊天辅助函数
- 图表校验结果整理
- 服务端模型配置解析
- 模板存储逻辑
- XML 工具函数与图操作

### 2.3 适合补单测的场景

- 纯函数
- 结构转换
- schema 校验
- XML patch / replace / validate
- provider 兼容逻辑

## 3. 端到端测试

### 3.1 目录

- `tests/e2e/chat.spec.ts`
- `tests/e2e/copy-paste.spec.ts`
- `tests/e2e/diagram-generation.spec.ts`
- `tests/e2e/error-handling.spec.ts`
- `tests/e2e/file-upload.spec.ts`
- `tests/e2e/history-restore.spec.ts`
- `tests/e2e/history.spec.ts`
- `tests/e2e/iframe-interaction.spec.ts`
- `tests/e2e/keyboard.spec.ts`
- `tests/e2e/language.spec.ts`
- `tests/e2e/model-config.spec.ts`
- `tests/e2e/multi-turn.spec.ts`
- `tests/e2e/save.spec.ts`
- `tests/e2e/settings.spec.ts`
- `tests/e2e/smoke.spec.ts`
- `tests/e2e/theme.spec.ts`
- `tests/e2e/upload.spec.ts`

### 3.2 已覆盖的业务面

- 基础页面可用性
- 聊天交互
- 图表生成
- 历史记录与恢复
- 文件上传
- 快捷键
- 语言切换
- 模型配置
- 多轮对话
- 保存功能
- 设置项与主题

## 4. 测试执行方式

### 4.1 单元测试

```bash
npm run test
```

### 4.2 端到端测试

```bash
npm run test:e2e
```

### 4.3 质量检查

```bash
npm run lint
npm run check
```

## 5. 推荐测试策略

### 5.1 改 `lib/*`

优先补单测，尤其是：

- `ai-providers.ts`
- `server-model-config.ts`
- `utils.ts`
- `chat-helpers.ts`

### 5.2 改页面交互

优先补 E2E，尤其是：

- 设置弹窗
- 模型选择
- 历史恢复
- 文件上传
- 图表导出

### 5.3 改 API 协议

至少补：

- 单测覆盖结构转换 / 参数校验
- 或 E2E 覆盖真实触发路径

## 6. 关键风险区建议补测

当前建议重点关注：

- 多 provider 的 baseURL / key 解析
- `server:*` 模型 ID 的选择逻辑
- 图片/PDF/URL 混合输入
- XML 自动修复后是否仍能被 draw.io 正确加载
- VLM 校验启停的降级逻辑
- Electron 专有流程与 Web 主流程是否一致

## 7. CI / 本地差异

Playwright 配置里：

- 本地默认用 `npm run dev`
- CI 默认用 `npm run start`

因此本地与 CI 的行为差异点主要在：

- 启动速度
- 是否走生产构建产物
- 端口不同：本地 `6002`，CI `6001`

## 8. 文档维护要求

新增测试文件后，请同步把测试意图补到本文件，避免只有文件名没有上下文。
