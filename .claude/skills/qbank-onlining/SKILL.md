---
name: qbank-onlining
description: 把 owner 买到的国企汇编卷、考公千题册等 PDF 题目线上化成央国企校招/考公题库时必须用：PDF 转结构化题目、去水印裁图、按模块→题型→考点分类、分批交 Codex 重写解析、机检加 Claude 复核、合入 qbank/ 并出考点统计。
---

本 skill 的正文、脚本和参考文件都在 `.codex/skills/qbank-onlining/`（Codex 与 Claude 共用一份）。先完整读 [`.codex/skills/qbank-onlining/SKILL.md`](../../../.codex/skills/qbank-onlining/SKILL.md)，按它执行。Claude 在这条流水线里的角色主要是：转换与修问题题、驱动 Mac 上的 Codex 批次、逐批复核（第 4 步）、合入发布与出统计。
