# 白话翻译 (YueTranslate)

<p align="center">
  <strong>一款轻巧、纯净、全端侧 ARM64 推理的开源粤语 / 白话全能翻译 Android 应用</strong>
</p>

<p align="center">
  <a href="https://github.com/luotianci4751/YueTranslate/releases/latest"><img alt="Version" src="https://img.shields.io/badge/version-v7.1.0-2563EB.svg" /></a>
  <img alt="Android" src="https://img.shields.io/badge/Android-8.0%2B%20(arm64--v8a)-10B981.svg" />
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/code%20license-MIT-blue.svg" /></a>
  <img alt="Size" src="https://img.shields.io/badge/APK-~15MB%20(含三大端侧推理引擎)-6366F1.svg" />
</p>

<p align="center">
  <a href="https://github.com/luotianci4751/YueTranslate/releases/latest"><strong>立即下载最新 Android APK (arm64-v8a)</strong></a>
</p>

---

## 核心特性

### 1. 六大粤语（白话）地域分支精准切换
不同于只做「港式书面粤语」的普通工具，**白话翻译**内置 6 大白话片区特色词表，在纯离线引擎、联网融合引擎、拍照覆盖翻译与端侧大模型中均精准生效：

| 白话片区 | 覆盖地区 | 典型口语特征词 |
| :--- | :--- | :--- |
| **香港白话** | 香港 / 港式日常 | `放工`、`巴士`、`冷氣`、`士多啤梨`、`好正` |
| **广州白话** | 广州 / 广府核心 | `老友`、`依家`、`落班`、`公交`、`濕濕碎`、`猴賽雷` |
| **广西白话** | 南宁 / 玉林 / 梧州 / 贵港 | `友仔`、`友女`、`唔知得`、`落班`、`嗦粉`、`醒水` |
| **澳门白话** | 澳门 / 濠江日常 | `依家`、`唔識`、`邊處`、`鐵馬`、`發財巴`、`幾好喎` |
| **台山·四邑** | 台山 / 开平 / 新会 / 恩平 | `𠊎`、`𠊎哋`、`今朝`、`落水`、`返歸`、`食晝` |
| **粤西·珠三角** | 湛江 / 茂名 / 顺德 / 佛山 | `老友`、`落水`、`返歸`、`食夜`、`講古吹水`、`搞乜鬼` |

### 2. 单架构 ARM64 三大端侧原生 AI 推理引擎（总 APK 仅 ~15 MB）
所有 C++ 推理内核共享同一份 `arm64-v8a` `libonnxruntime.so`，应用本体极简，权重包可在 **设置 → 模型管理** 按需下载、随时取消或删除释放空间：

| 内置原生引擎 | 对应可下载模型包 | 端侧离线能力 |
| :--- | :--- | :--- |
| **ONNX Runtime 1.20.0** | PP-OCRv4 中文检测 + 识别包（~14.9 MB） | 完全断网即可在手机端完成中文坐标框选识别 + 原图双层译文覆盖 |
| **Sherpa-ONNX 1.10.35** | SenseVoice 中/粤/英语音包（~228 MB） | 完全断网自动识别**粤语（`yue`）与普通话（`zh`）**，支持静音自动停录 |
| **ONNX Runtime GenAI 0.6.0** | Qwen2.5-0.5B INT4 ONNX（~314 MB） | **无需 Termux / Ollama**，在 App 进程内直接断网运行端侧大语言模型翻译 |
| **Rime 扩展词库热合并** | Rime 粤语扩展词库（~2.3 MB） | 下载即热合并进本机 56,098+ 粵典离线词典与 27,007 字粤拼库 |

### 3. 旗舰级交互体验与效率工具
- **重构底栏大圆键手势**：短按一键拍照并自动覆盖译文到原图；长按弹出 4 项扇形拖拽菜单（拍照翻译 / 相册识图 / 实时语音 / 悬浮翻译），滑动松手即执行并附带原生线性马达震动反馈。
- **双层原图覆盖拍照翻译**：底层 `<img>` 完整保留高清原图、顶层透明 `<canvas>` 采样背景色绘制译文贴片；自动扶正相机 EXIF 方向，轻点照片随时对比原图，一键保存覆盖译图到手机相册。
- **实时语音同传 & 真声港式粤语朗读**：支持系统语音与端侧 SenseVoice 双引擎，内置真实 `tl=yue` 港式粤语音频缓存与语速调节（0.6x–1.3x）及系统 TTS 离线兜底。
- **两款原生深浅色桌面小组件**：`4×1 白话快捷翻译条` 与 `4×2 每日白话金句卡片`（支持在桌面直接点「换一句」与朗读），以及系统全局可拖动悬浮翻译球。
- **完善的工程运维能力**：
  - 4 步交互动效新手引导；
  - 4 项真实识别与翻译性能基准测试（离线吞吐 / OCR 识别率 / 语音链路 / 大模型延迟）；
  - 独立文本 AI 与视觉大模型（Qwen-VL / GPT-4o / Gemini / Ollama）接口配置与连通性测试；
  - 升级安装自动弹出更新日志 + 支持自托管 `update.json` 在线检查更新；
  - 原生崩溃堆栈与全链路运行日志记录，一键导出至手机 `Download` 目录或系统分享。

---

## 目录结构

```text
baihua-translator/
├── android/
│   ├── AndroidManifest.xml         # 应用清单、权限、悬浮服务与双桌面小组件注册
│   ├── prepare_assets.mjs          # 资源打包与启动图标生成脚本
│   ├── assets/                     # 离线词库 (dict.tsv / jp.tsv / s2t.txt / rules.tsv / ppocr_keys_v1.txt)
│   ├── res/                        # 启动页、日夜主题、双桌面小组件布局与图标
│   └── src/top/cantonese/helper/   # 全部 10 个原生 Java 模块
│       ├── MainActivity.java
│       ├── LocalOnnxOcrEngine.java       # 端侧 PP-OCRv4 Det+Rec 引擎
│       ├── LocalSherpaAsrEngine.java     # 端侧 SenseVoice 粤/普语音引擎
│       ├── LocalGenAiLlmEngine.java      # 端侧 Qwen2.5 ORT-GenAI 引擎
│       ├── OfflineCantoneseEngine.java   # 本地离线词库与粤语语法引擎
│       ├── CantoneseAudioPlayer.java     # 真声粤语缓存与离线 TTS 兜底
│       ├── FloatingTranslateService.java # 系统悬浮球翻译服务
│       ├── TranslateBarWidgetProvider.java
│       ├── DailyPhraseWidgetProvider.java
│       └── AppLogger.java                # 崩溃捕获与滚动运行日志器
├── web/
│   └── build_html.mjs              # 前端现代液态玻璃 UI 与翻译/手势逻辑生成器
├── scripts/
│   ├── fetch_deps.mjs              # 自动拉取 ORT / Sherpa-ONNX / ORT-GenAI / Kotlin 依赖
│   └── build_apk.sh                # 命令行一键编译、dex、打包 arm64-v8a 并签名 APK
├── .github/workflows/release.yml   # GitHub Actions 标签触发自动编译发布 APK
├── update.json                     # 在线更新服务器清单模板（可直接用 GitHub Raw 托管）
├── LICENSE                         # MIT 开源许可证（适用于本项目代码）
└── THIRD_PARTY_NOTICES.md          # 第三方开源引擎与词库协议声明（含粵典非商业授权）
```

---

## 本地从零编译（Linux / macOS / CI）

### 环境要求
- JDK 17（用于 `javac` / `keytool`）
- Node.js 18+ & Python 3
- Android Build Tools（`aapt`, `zipalign`, `apksigner`, `dx` 及 `android.jar`）

### 一键构建步骤

```bash
# 1. 下载三大 ARM64 原生推理引擎依赖 (ONNX Runtime + Sherpa-ONNX + ORT-GenAI + Kotlin Stdlib)
node scripts/fetch_deps.mjs

# 2. 编译打包签名 APK（可通过环境变量传入你自己的签名密钥；未提供时自动生成本地测试密钥）
export KEYSTORE_PATH="./release.jks"
export KEYSTORE_PASS="your-keystore-password"
export KEY_ALIAS="cantonese"
export KEY_PASS="your-key-password"
bash scripts/build_apk.sh
```

产物位于 `build/白话助手.apk`。

---

## 自托管在线更新检查

App 内置了标准 JSON 更新检查客户端。将仓库根目录的 [`update.json`](update.json) 中的 `versionCode`、`highlights` 与 `downloadUrl` 更新后推送至主分支，然后在 App 中打开：

> **设置 → 关于白话翻译 → 更新服务器与版本日志**

填入本仓库的 Raw 链接即可免费自动检查新版：

```text
https://raw.githubusercontent.com/luotianci4751/YueTranslate/main/update.json
```

---

## 开源协议与致谢

- 本项目全部原创代码采用 **[MIT License](LICENSE)** 开源。
- 内置及可选下载的第三方词库与推理引擎分别遵循各自开源/开放协议，详见 **[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)**：
  - **粵典 (words.hk)**：Non-Commercial Open Data License 1.0（**仅限非商业用途，请务必遵守**）
  - **Rime Cantonese (`rime/rime-cantonese`)**：CC BY 4.0
  - **OpenCC (`BYVoid/OpenCC`)**：Apache License 2.0
  - **ONNX Runtime / ONNX Runtime GenAI**：MIT License
  - **Sherpa-ONNX (`k2-fsa/sherpa-onnx`)**：Apache License 2.0
  - **PaddleOCR (PP-OCRv4)**：Apache License 2.0
