# `readme-docs` 文档总览

本目录用于沉淀项目的内部工程文档，目标不是替代对外的 `README.md`，而是为后续开发、维护、协作、排障提供一套可持续更新的项目知识库。

## 目录定位

- 对外说明：根目录 `README.md`、`docs/en`、`docs/cn`、`docs/ja`
- 内部沉淀：`readme-docs`
- 本目录语言：以中文为主，保留必要的英文标识、路径、接口名、环境变量名

## 当前文档分册

- `readme-docs/01_project-info.md`：项目概述、产品能力、运行形态、目录鸟瞰
- `readme-docs/02_dev-rules.md`：开发约定、代码组织、修改边界、文档维护规则
- `readme-docs/03_module-design.md`：模块设计、核心调用链、端到端流程
- `readme-docs/04_api-protocol.md`：服务端接口、请求/响应约定、流式返回说明
- `readme-docs/05_data-struct.md`：核心数据结构、浏览器存储、配置结构
- `readme-docs/06_config-env.md`：环境变量、部署差异、配置建议
- `readme-docs/07_script-tools.md`：脚本、工具链、构建/发布方式
- `readme-docs/08_test-case.md`：测试体系、覆盖范围、执行方式
- `readme-docs/09_update-record.md`：文档沉淀记录
- `readme-docs/10_project-progress.md`：项目现状、风险点、后续建议

## 使用原则

- 改接口时，同步更新 `04_api-protocol.md`
- 改数据结构或本地存储时，同步更新 `05_data-struct.md`
- 改环境变量、部署方式、AI Provider 行为时，同步更新 `06_config-env.md`
- 新增脚本、测试、构建链路时，同步更新 `07_script-tools.md` 或 `08_test-case.md`
- 任何跨模块的重要变更，至少在 `09_update-record.md` 留一条记录

## 与现有文档体系的关系

- 根 `README.md`：面向首次访问者，强调产品价值、快速开始、部署入口
- `docs/*`：面向使用者，沉淀 Docker、Cloudflare、Provider、FAQ 等专题
- `packages/*/README.md`：面向子包使用者，说明 MCP Server 与 Claude Plugin
- `readme-docs/*`：面向仓库维护者，沉淀工程事实与长期知识

## 当前基线结论

基于当前仓库代码，项目核心形态如下：

- Web 主应用：`Next.js 16 + React 19 + App Router`
- 绘图内核：`react-drawio` 嵌入 `draw.io`
- AI 能力：基于 `Vercel AI SDK` 接入多家模型提供商
- 数据存储：浏览器端 `IndexedDB + localStorage + sessionStorage`
- 扩展形态：Electron 桌面版、MCP Server、Claude Code Plugin
- 国际化：运行时支持 `en / zh / ja / zh-Hant`

## 维护建议

- 本目录优先描述“当前实现事实”，不要写成泛泛规划文档
- 未落地能力用“建议 / 规划 / 风险”标明，不与现状混写
- 文档中的路径、脚本、接口名以仓库现状为准，避免抽象化改名
