# TianNiu 前端项目

[English](README.md) | [中文](README.zh-CN.md)

## 项目介绍

TianNiu 前端项目是一个基于 React + Vite 构建的现代前端应用框架，旨在提供高效、可扩展的开发体验。本项目集成了现代开发工具链，支持热模块替换（HMR）和 ESLint 代码规范检查。

### 技术栈

- **React** - UI 框架
- **Vite** - 构建工具，提供快速的开发服务器和构建速度
- **ESLint** - 代码质量检查工具

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

启动开发服务器后，访问 http://localhost:3006 查看应用。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

### 预览生产版本

```bash
npm run preview
```

## 部署

### Vercel 部署

1. 安装 Vercel CLI：
```bash
npm install -g vercel
```

2. 登录 Vercel：
```bash
vercel login
```

3. 部署项目：
```bash
vercel
```

### Netlify 部署

1. 安装 Netlify CLI：
```bash
npm install -g netlify-cli
```

2. 登录 Netlify：
```bash
netlify login
```

3. 初始化并部署：
```bash
netlify init
netlify deploy --prod
```

### 手动部署

将 `dist` 目录部署到任意静态文件服务器。

## 配置说明

### ESLint 配置扩展

如果开发生产应用，建议启用 TypeScript 的类型感知 lint 规则。关于如何集成 TypeScript 和 [`typescript-eslint`](https://typescript-eslint.io)，请参阅 [TS 模板](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts)。

### React Compiler

由于对开发和构建性能的影响，此模板未启用 React Compiler。如需添加，请参阅 [此文档](https://react.dev/learn/react-compiler/installation)。

## 可用插件

目前提供两个官方插件：

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) 使用 [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) 使用 [SWC](https://swc.rs/)