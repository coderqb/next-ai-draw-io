# 07 脚本与工具

## 1. npm scripts 总览

定义位置：`package.json`

| 脚本 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Next.js 开发环境，端口 `6002` |
| `npm run build` | 构建 Next.js 应用 |
| `npm run start` | 启动生产环境，端口 `6001` |
| `npm run lint` | 运行 `biome lint .` |
| `npm run format` | 运行 `biome check --write .` |
| `npm run check` | 运行 `biome ci` |
| `npm run preview` | Cloudflare 本地预览 |
| `npm run deploy` | Cloudflare 部署 |
| `npm run upload` | Cloudflare 上传 |
| `npm run cf-typegen` | 生成 Cloudflare 环境类型 |
| `npm run electron:dev` | 启动 Electron 开发联调 |
| `npm run electron:build` | 构建 Web 并编译 Electron |
| `npm run electron:compile` | 用 `esbuild` 编译 Electron 入口 |
| `npm run electron:start` | 启动 Electron 应用 |
| `npm run electron:prepare` | 为桌面打包准备资源 |
| `npm run dist` | 打完整 Electron 包 |
| `npm run dist:mac` | 打 macOS 包 |
| `npm run dist:win` | 打 Windows 包 |
| `npm run dist:win:build` | 构建 Windows 包但不发布 |
| `npm run dist:linux` | 打 Linux 包 |
| `npm run dist:all` | 打全平台包 |
| `npm run test` | 运行 `vitest` |
| `npm run test:e2e` | 运行 `playwright test` |

## 2. 工具链

### 2.1 代码质量

- `Biome`：格式化与 lint
- `TypeScript`：类型检查基础

### 2.2 测试

- `Vitest`：单元测试
- `Playwright`：E2E 测试
- `Testing Library`：组件/DOM 交互测试支持

### 2.3 构建与打包

- `Next.js`
- `OpenNext for Cloudflare`
- `Electron Builder`
- `esbuild`

## 3. `scripts/` 目录说明

### 3.1 `scripts/electron-dev.mjs`

作用：Electron 联调总控脚本。

流程包括：

1. 读取桌面端 preset 配置
2. 启动 Next.js 开发服务
3. 等待服务就绪
4. 编译 Electron TypeScript
5. 启动 Electron
6. 监听配置变化并重启

### 3.2 `scripts/prepare-electron-build.mjs`

作用：为 Electron 打包准备独立运行所需文件。

### 3.3 `scripts/test-diagram-operations.mjs`

作用：对图表 XML 操作函数做脚本级验证，偏向开发辅助，不等同于正式单测体系。

### 3.4 `scripts/afterPack.cjs`

作用：Electron Builder 的 `afterPack` hook。

职责包括：

- 复制 standalone 所需 `node_modules`
- 将符号链接转成真实文件/目录
- macOS 下执行 ad-hoc codesign

## 4. 测试配置文件

### 4.1 `vitest.config.mts`

- `environment = jsdom`
- 测试匹配：`tests/**/*.test.{ts,tsx}`
- 覆盖范围：`lib/**/*.ts`、`app/**/*.ts`、`app/**/*.tsx`

### 4.2 `playwright.config.ts`

- E2E 目录：`tests/e2e`
- 本地开发默认复用 `npm run dev`
- CI 默认走 `npm run start`
- 本地 baseURL：`http://localhost:6002`

## 5. 文档与专题目录

### 5.1 对外文档 `docs/`

- `docs/en`
- `docs/cn`
- `docs/ja`
- `docs/shape-libraries`

### 5.2 内部文档 `readme-docs/`

用于工程沉淀，不参与运行时逻辑。

## 6. 子包工具说明

### 6.1 `packages/mcp-server`

独立 npm 子包，面向 MCP 客户端，具备：

- 启动会话
- 创建图表
- 编辑图表
- 导出图表
- 浏览器实时预览

### 6.2 `packages/claude-plugin`

作为 Claude Code 插件目录的预留能力，目前更像“包装层 / 发布载体”。

## 7. 日常开发建议命令

### 7.1 Web 开发

```bash
npm install
cp env.example .env.local
npm run dev
```

### 7.2 质量检查

```bash
npm run lint
npm run test
```

### 7.3 桌面端联调

```bash
npm run electron:dev
```

### 7.4 Cloudflare 预览

```bash
npm run preview
```

## 8. 维护注意点

- 新增脚本时，优先写清输入/输出与依赖前提
- 改 Electron 打包链路时，要同步核对 `electron-builder.yml` 与 `afterPack.cjs`
- 改测试启动端口时，要同步更新 Playwright 配置与 README
