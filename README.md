<p align="center">
  <img src="docs/banner.svg" alt="白话翻译 YueTranslate Banner" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/luotianci4751/YueTranslate/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/luotianci4751/YueTranslate?color=2563EB&label=Release" /></a>
  <a href="https://luotianci4751.github.io/YueTranslate/"><img alt="Website" src="https://img.shields.io/badge/Official%20Site-Online-0EA5E9.svg" /></a>
  <img alt="Android" src="https://img.shields.io/badge/Android-8.0%2B%20(arm64--v8a)-10B981.svg" />
  <img alt="APK Size" src="https://img.shields.io/badge/APK-~15%20MB-6366F1.svg" />
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-3B82F6.svg" /></a>
</p>

<p align="center">
  <a href="https://luotianci4751.github.io/YueTranslate/"><strong>官方展示网站 &amp; 在线试玩</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/luotianci4751/YueTranslate/releases/latest"><strong>下载最新 APK</strong></a>
  &nbsp;·&nbsp;
  <a href="https://luotianci4751.github.io/YueTranslate/#feedback"><strong>错误报告提交</strong></a>
  &nbsp;·&nbsp;
  <a href="#端侧-ai-架构">端侧架构</a>
  &nbsp;·&nbsp;
  <a href="#从零编译">从零编译</a>
</p>

---

## 界面与核心交互一览

<p align="center">
  <img src="docs/showcase.svg" alt="YueTranslate 界面与交互预览" width="100%" />
</p>

---

## 为什么做「白话翻译」？

市面上的通用翻译软件在做粤语（白话）翻译时，往往有四个痛点：
1. **只会翻「书面港式粤语」**：遇到广州、广西、澳门、台山四邑或粤西白话的日常口语（`友仔`、`落班`、`唔知得`、`落水`、`返歸`、`𠊎`），几乎一概不认或翻译得生硬别扭；
2. **高度依赖联网与付费订阅**：没网就不能查词、不能识图、不能语音识别；
3. **臃肿、广告多、隐私不透明**：动辄一两百 MB，还伴随着开屏广告与云端日志收集；
4. **拍照翻译流程繁琐**：拍完照要反复确认、无法直接把白话译文贴回原图位置，也没法保存译图。

**YueTranslate（白话翻译）** 从零打磨，将 **56,098+ 《粵典》离线词条** 与 **三大 ARM64 原生端侧 AI 推理库（ONNX Runtime + Sherpa-ONNX + ORT-GenAI）** 塞进一个仅 **~15 MB** 的无广告开源包里，让手机真正拥有「**离线可用、按需扩展、手势一步直达**」的旗舰白话翻译体验。

---

## 与传统翻译工具对比

| 维度 | 白话翻译 (YueTranslate) | 传统商业翻译 App |
| :--- | :---: | :---: |
| **安装包体积** | **~15 MB**（含三大端侧 C++ 引擎） | 120 ~ 300+ MB |
| **粤语片区支持** | **6 大白话分支精准切换**（港/广/桂/澳/四邑/粤西） | 仅单一通用粤语 |
| **离线核心词库** | 内置 **56,098 粵典词条 + 27,007 粤拼 + OpenCC** | 离线包简陋或收费 |
| **断网拍照原图覆盖** | **支持**（内置 ONNX Runtime 端侧跑 PP-OCRv4） | 多数需联网 |
| **断网粤/普语音识别** | **支持**（内置 Sherpa-ONNX 端侧跑 SenseVoice） | 多数需联网 |
| **断网端侧大模型** | **支持**（内置 ORT-GenAI 直跑 Qwen2.5-0.5B INT4） | 不支持 |
| **交互效率** | 底栏大圆键 **长按扇形拖拽** + 桌面双小组件 + 悬浮球 | 多级页面跳转 |
| **开源与隐私** | **100% 开源 · 无广告 · 密钥与数据仅存本机** | 闭源黑盒 |

---

## 六大白话地域分支精准覆盖

> 切换片区后，在 **离线词库引擎、联网融合引擎、拍照覆盖翻译、端侧大模型** 中均立即生效，不再出现「切了没变化」的情况。

| 白话片区 | 覆盖地区 | 典型高频口语示例 |
| :--- | :--- | :--- |
| **香港白话** | 香港 / 港式日常 | `放工` · `而家` · `巴士` · `冷氣` · `士多啤梨` · `好正` |
| **广州白话** | 广州 / 广府核心 | `老友` · `依家` · `落班` · `公交` · `濕濕碎` · `猴賽雷` |
| **广西白话** | 南宁 / 玉林 / 梧州 / 贵港 | `友仔` · `友女` · `唔知得` · `落班` · `嗦粉` · `醒水` · `冇得頂` |
| **澳门白话** | 澳门 / 濠江日常 | `依家` · `唔識` · `邊處` · `鐵馬` · `發財巴` · `幾好喎` |
| **台山·四邑** | 台山 / 开平 / 新会 / 恩平 | `𠊎` · `𠊎哋` · `今朝` · `落水` · `返歸` · `食晝` · `冇相干` |
| **粤西·珠三角** | 湛江 / 茂名 / 顺德 / 佛山 | `老友` · `落水` · `返歸` · `食夜` · `講古吹水` · `搞乜鬼` |

---

## 端侧 AI 架构

所有原生 C++ 推理引擎均以单架构 `arm64-v8a` 编译集成并**共享同一份 `libonnxruntime.so`**，避免重复占包：

```mermaid
flowchart TB
    UI["WebView 液态玻璃交互层\n(主页翻译 / 扇形拖拽大圆键 / 双层 Canvas 原图覆盖 / 模型与跑分)"]
    BRIDGE["MainActivity AndroidBridge\n(异步线程池 / 触感反馈 / 日志捕获 / 多文件包下载器)"]

    UI <--> BRIDGE

    subgraph NATIVE["内置 ARM64 原生引擎 (lib/arm64-v8a/)"]
        LEX["OfflineCantoneseEngine\n5.6万粵典 + 2.7万粤拼 + 6片区规则"]
        OCR["LocalOnnxOcrEngine\nONNX Runtime 1.20.0 (PP-OCRv4 Det+Rec)"]
        ASR["LocalSherpaAsrEngine\nSherpa-ONNX 1.10.35 (SenseVoice 粤/普)"]
        LLM["LocalGenAiLlmEngine\nORT-GenAI 0.6.0 (Qwen2.5-0.5B INT4)"]
        TTS["CantoneseAudioPlayer\n港式真声缓存 + 离线 TTS 兜底"]
    end

    BRIDGE --> LEX
    BRIDGE --> OCR
    BRIDGE --> ASR
    BRIDGE --> LLM
    BRIDGE --> TTS

    SYS["系统能力扩展\n4×1 / 4×2 桌面小组件 · 全局悬浮球 · 崩溃日志导出"]
    BRIDGE --> SYS
```

### 按需下载的离线模型包（位于「设置 → 模型管理与识别性能测试」）

应用本体仅 ~15 MB，所有大模型权重均**按需下载、可随时取消、可一键删除释放空间**：

| 离线模型包 | 体积 | 驱动引擎 | 实际能力 |
| :--- | :---: | :--- | :--- |
| **独立多任务情绪模型 (INT8 MLP + ONNX 接口)** | `36 KB`（内置） | 内置 MLP / `ONNX Runtime` | 预测 8 维情绪概率 + 效价/唤醒/强度连续值，按情绪浓淡实时驱动译文选词与语气词 |
| **Rime 粤语深度扩展词库** | `2.3 MB` | 离线词库引擎 | 下载完自动解析并热合并进本机词典与粤拼检索 |
| **PP-OCRv4 中文识图包 (Det+Rec)** | `14.9 MB` | 内置 `ONNX Runtime` | 完全断网即可框选识别图片中文并原地覆盖白话译文 |
| **SenseVoice 中/粤语音包** | `228.2 MB` | 内置 `Sherpa-ONNX` | 完全断网自动识别**粤语与普通话**人声并静音自动停录 |
| **Qwen2.5-0.5B 端侧大模型 (INT4)** | `313.8 MB` | 内置 `ORT-GenAI` | **无需 Termux/Ollama**，App 进程内直接断网神经翻译 |

> 🧠 **开源独立情绪模型训练套件**：本仓库完整开源了中/粤对话情绪标注集、零依赖 INT8 神经 MLP 训练脚本，以及基于 `hfl/rbt3` 的 **PyTorch → INT8 ONNX Transformer 训练与导出流水线**（手机端 `LocalOnnxEmotionEngine.java` 开箱即用）。详见 [`training/emotion/README.md`](training/emotion/README.md)！

> 同时支持**独立配置云端文本 AI（DeepSeek / OpenAI / 硅基流动）与视觉大模型（Qwen-VL / GPT-4o-mini / Gemini Flash / 本机 Ollama）**，支持多组模型档案一键切换与接口连通性测试。

---

## 快速上手指南

- **一键拍照覆盖译文**：直接短按屏幕**底部正中央大圆键**（或输入框右上角相机图标）→ 拍完自动扶正方向、识别文字并直接覆盖白话译文到原图；**轻点图片**可瞬间对比原图，点 **「保存译图」** 存回手机相册。
- **长按扇形拖拽切换**：长按**底部中央大圆键 0.2 秒不松手** → 弹出 4 项弧形菜单（`拍照翻译` / `相册识图` / `实时语音` / `悬浮翻译`）→ 手指滑到目标松手立即执行并记住常用模式。
- **添加桌面小组件**：打开 **设置 → 桌面小组件与悬浮工具**，一键将 `4×1 快捷翻译条` 与 `4×2 每日白话金句` 固定到手机桌面（自动适配深浅色壁纸）。
- **四项真实性能跑分**：打开 **设置 → 模型管理与识别性能测试 → 一键全测**，真机实测离线 6 片区吞吐（ms/句）、OCR 坐标识别率（%）、ASR/TTS 延迟与端侧/云端大模型响应速度。
- **报错反馈与日志导出**：遇到任何异常，打开 **设置 → 存储与数据管理 → 运行日志与报错反馈**，一键保存完整诊断日志（含原生崩溃堆栈与引擎状态）至手机 `Download` 目录或直接系统分享提交 Issue。

---

## 在线更新服务器（零成本自托管）

App 内置版本升级自动弹窗与标准 JSON 更新检查客户端。在 **设置 → 关于白话翻译 → 更新服务器与版本日志** 填入本仓库的更新源地址：

```text
https://raw.githubusercontent.com/luotianci4751/YueTranslate/main/update.json
```

即可自动检测新版并弹窗展示更新要点与下载直链。

---

## 从零编译

无需重型 Gradle 缓存，一条脚本即可在 Linux / macOS / GitHub Actions 上 20 秒完成从源码到签名 APK 的完整构建：

### 环境依赖
- JDK 17（`javac` / `keytool`）
- Node.js 18+ & Python 3
- Android CLI 工具（`aapt`, `zipalign`, `apksigner`, `dalvik-exchange (dx)`, `android-sdk-platform-23`）

```bash
# 1. 克隆仓库
git clone https://github.com/luotianci4751/YueTranslate.git
cd YueTranslate

# 2. 自动拉取三大 ARM64 原生引擎 (ONNX Runtime 1.20.0 + Sherpa-ONNX 1.10.35 + ORT-GenAI 0.6.0)
node scripts/fetch_deps.mjs

# 3. 编译、打包单架构 arm64-v8a 并 v2+v3 签名（未传密钥环境变量时自动生成本地测试密钥）
export KEYSTORE_PATH="./release.jks"
export KEYSTORE_PASS="your-keystore-password"
export KEY_ALIAS="cantonese"
export KEY_PASS="your-key-password"
bash scripts/build_apk.sh
```

构建产物输出至 `build/白话助手.apk`。

---

## 常见问题 (FAQ)

<details>
<summary><strong>1. 为什么只支持 Android 8.0+ 和 arm64-v8a？</strong></summary>
<p>近 7 年的主流安卓手机均为 64 位 ARM64 架构。剥离 32 位和 x86 原生库可以将三大端侧 AI 引擎的压缩体积从 50+ MB 压缩到仅 9 MB 左右，让总安装包控制在 ~15 MB。</p>
</details>

<details>
<summary><strong>2. 不下载那些离线模型包也能正常使用吗？</strong></summary>
<p>完全可以！安装包自带 5.6 万+ 粵典离线词库、2.7 万粤拼、6 大片区语法引擎、免费云端 OCR 覆盖、系统自带语音识别以及港式粤语真声朗读。下载离线包是为了在<strong>完全断网 / 飞行模式</strong>下获得离线 OCR、离线粤语语音和端侧大模型能力。</p>
</details>

<details>
<summary><strong>3. 为什么开启端侧 Qwen2.5 首次翻译会慢一两秒？</strong></summary>
<p>首次调用需要将 314 MB 模型权重从闪存加载到内存并初始化 KV Cache，加载完成后常驻进程内，后续翻译会明显提速。</p>
</details>

<details>
<summary><strong>4. 遇到闪退或识别异常如何反馈？</strong></summary>
<p>重新打开 App，进入 <strong>设置 → 存储与数据管理 → 运行日志与报错反馈</strong>，点击「保存到下载目录」或「复制全部诊断日志」，在 <a href="https://github.com/luotianci4751/YueTranslate/issues">Issues</a> 中附上日志即可快速定位。</p>
</details>

---

## Roadmap 路线图

- [x] 6 大白话地域分支精准切换 + 5.6 万《粵典》离线词库热更新
- [x] 底栏大圆键长按扇形拖拽交互 + 原图双层 Canvas 覆盖翻译
- [x] 原生 `arm64-v8a` 三大端侧 AI 引擎（ONNX Runtime + Sherpa-ONNX + ORT-GenAI）
- [x] 4×1 / 4×2 深浅色桌面小组件 + 全局悬浮球 + 自动更新弹窗 + 日志导出
- [ ] 支持端侧 Qwen2.5 **流式逐字吐字**输出显示
- [ ] 支持端侧离线**粤语本地 TTS 合成模型**（VITS / Kokoro ONNX）完全断网发声
- [ ] 支持自定义词条在线同步与用户词库导入导出文件选择器
- [ ] 持续扩充台山·四邑、广西、粤西地道民间俗语与歇后语库

欢迎提交 **Issue** 反馈各地白话地道词汇，或直接发起 **Pull Request** 一起完善粤语开源生态！

---

## 开源协议与致谢

- 本项目全部原创代码采用 **[MIT License](LICENSE)** 开源。
- 第三方词库与端侧推理引擎均遵守各自开源 / 开放数据授权，详见 **[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)**：
  - **粵典 (words.hk)** — Non-Commercial Open Data License 1.0（**内置词库数据仅限非商业用途**）
  - **Rime Cantonese (`rime/rime-cantonese`)** — CC BY 4.0
  - **OpenCC (`BYVoid/OpenCC`)** — Apache License 2.0
  - **Microsoft ONNX Runtime & ONNX Runtime GenAI** — MIT License
  - **Sherpa-ONNX (`k2-fsa/sherpa-onnx`)** — Apache License 2.0
  - **PaddleOCR (PP-OCRv4)** — Apache License 2.0

<p align="center">
  如果这个项目帮到了你，欢迎点一颗 <strong>Star</strong> 支持！
</p>
