# Cloudflare Pages 零成本迁移指南（tools.imuxuan.com）

本仓库已整理为纯静态产物 + 程序化 SEO 构建脚本，可直接 0 成本托管至 **Cloudflare Pages**（免费版明确允许挂 AdSense 与 Affiliate，且全球边缘 CDN 显著提升海外 Googlebot 抓取与加载速度）。

## 3 分钟接入步骤
1. 在 GitHub 新建仓库 `leotyndale/imuxuan-tools`（可公开或私有），推送本目录：`git push -u origin main`。
2. 登录 Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**，选择 `imuxuan-tools`：
   - **Production branch**：`main`
   - **Build command**：留空（或填 `python3 scripts/generate_llm_pages.py`）
   - **Build output directory**：`/`
3. 部署成功后，在 Pages 项目 → **Custom domains** 添加 `tools.imuxuan.com`，按提示在阿里云 DNS 把 `tools` 的 A 记录改为 Cloudflare 给出的 `CNAME`（指向 `imuxuan-tools.pages.dev`）。
4. 切好之后，更新 `assets/affiliate-config.js` 里的 `runpod` / `vultr` / `vastai` / `digitalocean` 联盟参数并 `git push`，全站 130+ 页面 30 秒内自动生效。
