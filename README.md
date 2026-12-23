# TianNiu Frontend Project

[English](README.md) | [中文](README.zh-CN.md)

## Project Introduction

TianNiu Frontend Project is a modern frontend application framework built with React + Vite, designed to provide an efficient and scalable development experience. This project integrates modern development toolchains, supporting Hot Module Replacement (HMR) and ESLint code standard checking.

### Technology Stack

- **React** - UI Framework
- **Vite** - Build tool providing fast development server and build speed
- **ESLint** - Code quality checking tool

## Quick Start

### Install Dependencies

```bash
npm install
```

### Development Mode

```bash
npm run dev
```

After starting the development server, visit http://localhost:3006 to view the application.

### Build Production Version

```bash
npm run build
```

Build artifacts will be output to the `dist` directory.

### Preview Production Version

```bash
npm run preview
```

## Deployment

### Vercel Deployment

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy the project:
```bash
vercel
```

### Netlify Deployment

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Login to Netlify:
```bash
netlify login
```

3. Initialize and deploy:
```bash
netlify init
netlify deploy --prod
```

### Manual Deployment

Deploy the `dist` directory to any static file server.

## Configuration Notes

### ESLint Configuration Expansion

If developing a production application, it is recommended to use TypeScript with type-aware lint rules enabled. For information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io), check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts).

### React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Available Plugins

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)