# 🔬 Wafer Map Alignment Calculator

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Platform](https://img.shields.io/badge/platform-web-lightgrey.svg)
![Language](https://img.shields.io/badge/language-JavaScript-yellow.svg)

**晶圆测试 Map 坐标对齐计算器**

*解决半导体测试中测试机(Tester)与探针台(Prober)之间的坐标映射问题*

[English](#english) | [中文](#中文)

</div>

---

## 中文

### 📖 项目简介

在半导体晶圆测试过程中，测试机(Tester)和探针台(Prober)通常使用不同的坐标系统来标识晶圆上的Die位置。这种坐标差异会导致测试数据难以匹配和追溯。

**Wafer Map Alignment Calculator** 是一款纯前端工具，通过输入已知的对应坐标点，自动计算出两个坐标系统之间的变换参数，帮助工程师快速完成坐标对齐工作。

### ✨ 功能特性

- 🧮 **智能变换计算** - 自动检测并计算坐标变换类型（平移、镜像、旋转）
- 📊 **可视化验证** - Canvas 绘制的坐标对比图，直观验证变换正确性
- ⚡ **快速测试** - 实时转换任意坐标点，验证变换结果
- 🎨 **现代化UI** - 深色主题 + 玻璃拟态设计，视觉体验出色
- 📱 **响应式设计** - 完美适配桌面和移动设备
- 🔒 **纯前端运行** - 无需后端服务，数据安全有保障

### 🚀 快速开始

#### 方式一：直接使用

1. 下载或克隆本项目
2. 直接在浏览器中打开 `index.html` 即可使用

```bash
git clone https://github.com/your-username/wafer-map-alignment-calculator.git
cd wafer-map-alignment-calculator
open index.html  # macOS
# 或
start index.html # Windows
```

#### 方式二：部署到服务器

由于本项目是纯静态文件，可以直接部署到任何静态托管服务：

- GitHub Pages
- Netlify
- Vercel
- 任意 Web 服务器

### 📝 使用指南

#### 第一步：确定对应点

在晶圆上选择 **2-3个** 已知的 Die 位置。这些 Die 需要在探针台和测试机上都能准确识别。

> 💡 **提示**：选择分布在晶圆不同位置的Die点，可以获得更准确的变换参数

#### 第二步：记录坐标

分别记录每个 Die 在两个设备上显示的坐标：

| Die | 探针台坐标 (Prober) | 测试机坐标 (Tester) |
|-----|---------------------|---------------------|
| #1  | (X₁, Y₁)           | (X'₁, Y'₁)         |
| #2  | (X₂, Y₂)           | (X'₂, Y'₂)         |
| #3  | (X₃, Y₃)           | (X'₃, Y'₃)         |

#### 第三步：输入数据

将记录的坐标对输入到计算器中，确保每对坐标对应同一个物理 Die。

#### 第四步：获取结果

点击「计算变换参数」按钮，系统将自动分析坐标变换关系，给出：

- 变换类型（平移/镜像/旋转）
- 偏移量 (Offset X, Y)
- 翻转状态 (Flip X, Y)
- 旋转角度
- 测试机参考点设置建议

### 🧠 算法原理

本工具使用 **仿射变换 (Affine Transformation)** 算法来计算坐标映射关系：

```
Tester_X = a₁ × Prober_X + b₁ × Prober_Y + c₁
Tester_Y = a₂ × Prober_X + b₂ × Prober_Y + c₂
```

支持的变换类型：

| 变换类型 | 描述 |
|---------|------|
| **平移 (Translation)** | 坐标系原点位置不同 |
| **X轴镜像 (Flip X)** | X轴方向相反 |
| **Y轴镜像 (Flip Y)** | Y轴方向相反 |
| **旋转90°** | 坐标轴顺时针旋转90度 |
| **旋转180°** | 坐标轴旋转180度 |
| **旋转270°** | 坐标轴顺时针旋转270度 |

### 🔍 坐标差异的常见原因

1. **坐标原点不同** - 测试机和探针台可能使用不同的原点位置
2. **坐标轴方向不同** - X/Y轴的正方向可能相反
3. **坐标轴镜像** - 可能存在X或Y轴的镜像翻转
4. **起始索引不同** - 有些从(0,0)开始，有些从(1,1)开始
5. **Notch位置不同** - 不同设备对晶圆方向的定义可能不同
6. **参考点设置不同** - 各自选择了不同的物理Die作为参考点

### 📁 项目结构

```
wafer-map-alignment-calculator/
├── 📄 index.html          # 主页面
├── 🎨 styles.css          # 样式文件（深色主题 + 玻璃拟态）
├── ⚙️ calculator.js       # 核心计算逻辑
├── 📋 PROJECT_MEMORY.md   # 项目文档
└── 📖 README.md           # 本文件
```

### 🛠️ 技术栈

- **HTML5** - 语义化结构
- **CSS3** - 玻璃拟态、渐变、动画
- **Vanilla JavaScript** - 零依赖，原生实现
- **Canvas API** - 可视化绘制

### 🌍 浏览器兼容性

| 浏览器 | 最低版本 |
|--------|---------|
| Chrome | 60+ |
| Firefox | 55+ |
| Safari | 12+ |
| Edge | 79+ |

### 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 📄 许可证

本项目采用 [MIT License](LICENSE) 开源许可证。

---

## English

### 📖 About

In semiconductor wafer testing, the Tester and Prober typically use different coordinate systems to identify die positions on a wafer. This coordinate discrepancy makes it difficult to match and trace test data.

**Wafer Map Alignment Calculator** is a pure frontend tool that automatically calculates transformation parameters between two coordinate systems by inputting known corresponding coordinate points, helping engineers quickly complete coordinate alignment work.

### ✨ Features

- 🧮 **Smart Transformation** - Automatically detects and calculates transformation types (translation, flip, rotation)
- 📊 **Visual Verification** - Canvas-drawn coordinate comparison diagram for intuitive validation
- ⚡ **Quick Test** - Real-time coordinate conversion for result verification
- 🎨 **Modern UI** - Dark theme + glassmorphism design
- 📱 **Responsive** - Works perfectly on desktop and mobile devices
- 🔒 **Client-side Only** - No backend required, data stays secure

### 🚀 Quick Start

```bash
git clone https://github.com/your-username/wafer-map-alignment-calculator.git
cd wafer-map-alignment-calculator
open index.html
```

### 📝 Usage

1. **Identify Corresponding Dies** - Select 2-3 known die positions on the wafer
2. **Record Coordinates** - Record each die's coordinates on both Prober and Tester
3. **Input Data** - Enter the coordinate pairs into the calculator
4. **Get Results** - Click "Calculate" to get transformation parameters

### 🧠 Algorithm

This tool uses **Affine Transformation** to calculate coordinate mapping:

- Translation (offset)
- X-axis flip / Y-axis flip
- Rotation (90°, 180°, 270°)

### 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Made with ❤️ for Semiconductor Engineers**

</div>
