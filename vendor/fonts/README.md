# OurStory 网页字体

页面和导出画布共用同一组本地字体。中文标题使用得意黑，正文使用 Noto Sans SC，贺卡和来信风格字幕使用 Noto Serif SC。品牌英文、正文西文和时长数字使用 Roboto。相纸和成品的英文题字使用设备自带的 Georgia 斜体，缺失时依次使用 Times New Roman 或系统衬线字体。

| 字体来源 | 本地模块 | 字重 | 许可文件 |
| --- | --- | --- | --- |
| [得意黑 2.0.1](https://github.com/atelier-anchor/smiley-sans/releases/tag/v2.0.1) | Display | 原生倾斜字形 | [smiley-OFL.txt](smiley-OFL.txt) |
| [Noto Sans SC 2.004](https://github.com/google/fonts/tree/main/ofl/notosanssc) | Sans | 可变字重 | [notosanssc-OFL.txt](notosanssc-OFL.txt) |
| [Roboto 3.015](https://github.com/google/fonts/tree/main/ofl/roboto) | Numbers | 可变字重 | [roboto-OFL.txt](roboto-OFL.txt) |
| [Noto Serif SC 2.003](https://github.com/google/fonts/tree/main/ofl/notoserifsc) | Serif | 500 | [notoserifsc-OFL.txt](notoserifsc-OFL.txt) |

贺卡邮局额外使用 [霞鹜文楷](lxgw-OFL.txt)、[资源圆体](rounded-OFL.txt) 和 [Great Vibes](greatvibes-OFL.txt)。`post-fonts.js` 按需读取 `type-Letter-v1.mjs`、`type-RoundMedium-v1.mjs`、`type-Script-v1.mjs`。英文花体用于卡片题字，中文八款字体均在本地绘制，收信人不需要安装字体。

贺卡新增的四种字形来自 Google Fonts 的简体中文字体库，均使用 SIL Open Font License 1.1 许可。

| 选项 | 字体来源 | 本地模块 | 许可文件 |
| --- | --- | --- | --- |
| 毛笔楷 | [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) | Brush | [mashanzheng-OFL.txt](mashanzheng-OFL.txt) |
| 快乐体 | [ZCOOL KuaiLe](https://github.com/google/fonts/tree/main/ofl/zcoolkuaile) | Joy | [zcoolkuaile-OFL.txt](zcoolkuaile-OFL.txt) |
| 行草 | [Long Cang](https://github.com/google/fonts/tree/main/ofl/longcang) | Long | [longcang-OFL.txt](longcang-OFL.txt) |
| 黄油体 | [ZCOOL QingKe HuangYou](https://github.com/google/fonts/tree/main/ofl/zcoolqingkehuangyou) | Butter | [zcoolqingkehuangyou-OFL.txt](zcoolqingkehuangyou-OFL.txt) |

这些字体均由 FontTools 转为 WOFF2，保留原署名和许可，重命名字族并去除提示指令。编辑器用 `type-Labels-v1.mjs` 预览选项上的字样，选择时才加载对应的 `type-*-v1.mjs`。微信收信页按贺卡保存的编号载入所选字体。

用 FontTools 为首表四款字体制作了 WOFF2 子集，保留署名与许可信息，去除提示指令，重命名字体家族并将宋体固定为中等字重。标题子集覆盖内置文案，正文字库和宋体子集包含 GB 2312 常用简体字、界面用字及标点。未收录的字形由浏览器调用系统备用字体显示。

运行时从 `assets/type-*-v2.mjs` 解码字体，不依赖外部服务。宋体在进入对应模板时解码。更新字体模块时需同步修改 `index.html`、`typography.js`、`sw.js` 及 `tests/startup.cjs` 中的版本标识。
