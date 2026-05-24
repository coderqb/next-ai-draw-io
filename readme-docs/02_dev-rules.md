# 02 开发规范

## 1. 总体原则

本项目已形成较清晰的工程分层，后续改动应遵循：

- 优先沿用现有分层，不随意创造新的“中间层”
- 优先修根因，不做只覆盖表象的补丁
- 变更保持局部收敛，避免跨目录大范围重构
- 文档与代码同改，尤其是 API、配置、数据结构变更

## 2. 代码组织约定

### 2.1 页面与路由

- 页面放在 `app/`
- API 放在 `app/api/`
- 多语言页面统一放在 `app/[lang]/`

### 2.2 组件

- 通用 UI 基础组件放在 `components/ui/`
- 业务组件放在 `components/`
- 聊天子域组件放在 `components/chat/`

### 2.3 业务逻辑

- 通用业务逻辑放在 `lib/`
- 可复用状态逻辑放在 `hooks/`
- 跨组件共享状态优先使用 `contexts/`

### 2.4 桌面端

- Electron 主进程与预加载只放在 `electron/`
- 不把 Electron 专有逻辑反向污染 Web 主应用

## 3. 命名与路径约定

- 使用 `@/` 路径别名引用工程内模块
- 文件名整体以 kebab-case 为主
- React 组件命名使用 PascalCase
- 环境变量统一全大写下划线命名
- Storage key 统一集中在 `lib/storage.ts`

## 4. 前后端边界约定

### 4.1 Client / Server 分离

- 需要浏览器 API 的模块显式声明 `"use client"`
- API Route 内只保留服务端逻辑，不混入前端状态
- 涉及模型密钥和服务端 provider 的逻辑必须落在服务端

### 4.2 draw.io 交互边界

- draw.io 实例与图表导出/载入统一通过 `DiagramProvider` 管理
- 不在多个组件里直接散落操作 `drawioRef`

## 5. 状态存储约定

- 会话与模板：`IndexedDB`
- 持久偏好：`localStorage`
- 临时输入态：`sessionStorage`
- 后续新增存储 key 时，优先补到 `lib/storage.ts`

## 6. AI Provider 扩展约定

新增 provider 时，至少同步检查以下位置：

- `lib/ai-providers.ts`
- `lib/types/model-config.ts`
- `app/api/validate-model/route.ts`
- `env.example`
- `docs/*/ai-providers.md`
- `readme-docs/06_config-env.md`

如 provider 具备特殊请求头、base URL、推理参数或多 system message 限制，也要同步记录。

## 7. Prompt 与 XML 规则

- 系统提示词集中维护在 `lib/system-prompts.ts`
- 图表校验提示词集中在 `lib/validation-prompts.ts`
- XML 处理、修复、校验逻辑集中在 `lib/utils.ts`
- 不要在页面组件内手写分散的 XML 修补逻辑

## 8. 文档更新规则

### 8.1 何时必须更新 `readme-docs`

以下变更属于必须更新文档的范围：

- 新增或删除 API Route
- 修改请求头、请求体、响应结构
- 新增 localStorage / IndexedDB 结构
- 新增脚本或变更构建流程
- 新增 provider、部署方式、桌面端能力
- 变更会话管理、历史管理、模板管理逻辑

### 8.2 更新对应关系

- API 变更 -> `04_api-protocol.md`
- 数据结构变更 -> `05_data-struct.md`
- 环境变量变更 -> `06_config-env.md`
- 脚本 / 工具链变更 -> `07_script-tools.md`
- 测试策略变更 -> `08_test-case.md`
- 里程碑变更 -> `09_update-record.md` / `10_project-progress.md`

## 9. 格式与质量约定

当前仓库采用 `Biome`：

- 格式化：`npm run format`
- Lint：`npm run lint`
- CI 检查：`npm run check`

注意：`components/ui/**` 在 `biome.json` 中被排除格式化与 lint，说明该目录应尽量少做风格化修改，保持对上游样式/生成结构的兼容。

## 10. 测试约定

- 逻辑函数优先补单测
- 端到端关键交互优先补 Playwright
- 不为没有测试体系的目录强行引入额外工具
- 测试应围绕改动点，不顺手修 unrelated failure

## 11. 提交前自检建议

推荐顺序：

1. 看 diff 是否只覆盖目标范围
2. 跑 `npm run lint`
3. 跑相关单测或 E2E
4. 核对 `env.example`、README、`readme-docs` 是否同步
5. 检查多语言/桌面端/Cloudflare 场景是否被意外影响
