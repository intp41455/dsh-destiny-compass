window.__ModuleLoader__.load({
  id: "dsh-destiny-compass",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const { useCallback, useEffect, useState } = React;

    const CSS = `
.dc-root{display:flex;flex-direction:column;gap:10px;padding:12px;height:100%;overflow:auto;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-primary,#1f2329);background:var(--dsw-alias-bg-layer-1,transparent);box-sizing:border-box}
.dc-card{border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.25));border-radius:10px;padding:10px;background:var(--dsw-alias-bg-layer-1,transparent);display:flex;flex-direction:column;gap:8px;box-sizing:border-box}
.dc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dc-title{font-size:14px;font-weight:600}
.dc-muted{font-size:12px;color:var(--dsw-alias-label-secondary,#666)}
.dc-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.dc-field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--dsw-alias-label-secondary,#666)}
.dc-input,.dc-select{width:100%;box-sizing:border-box;padding:5px 7px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.3));border-radius:6px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font:inherit}
.dc-btn{border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.3));border-radius:6px;padding:5px 10px;background:transparent;color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.dc-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dc-btn:disabled{opacity:.55;cursor:wait}
.dc-btn-primary{border-color:var(--dsw-alias-brand-primary,#4f6bed);background:var(--dsw-alias-brand-primary,#4f6bed);color:#fff}
.dc-chip{border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.3));border-radius:999px;padding:3px 9px;background:transparent;color:var(--dsw-alias-label-secondary,#666);font:inherit;font-size:12px;cursor:pointer}
.dc-chip.active{border-color:var(--dsw-alias-brand-primary,#4f6bed);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6bed) 14%,transparent);color:var(--dsw-alias-label-primary,inherit)}
.dc-badge{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:2px 8px;font-size:11px;background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.12));color:var(--dsw-alias-label-secondary,#666)}
.dc-badge.ok{color:var(--dsw-alias-state-success-primary,#1a7f37);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#1a7f37) 12%,transparent)}
.dc-badge.warn{color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dc-error{color:var(--dsw-alias-state-error-primary,#cf222e);font-size:12px;white-space:pre-wrap}
.dc-table{width:100%;border-collapse:collapse;font-size:12px}
.dc-table th,.dc-table td{border-bottom:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.2));padding:4px 6px;text-align:left;vertical-align:top}
.dc-table th{color:var(--dsw-alias-label-secondary,#666);font-weight:500}
.dc-details{border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.2));border-radius:8px;padding:6px 8px}
.dc-details summary{cursor:pointer;font-weight:500}
.dc-pre{margin:6px 0 0;white-space:pre-wrap;word-break:break-word;font:inherit;font-size:12px;color:var(--dsw-alias-label-secondary,#555)}
.dc-list{display:flex;flex-direction:column;gap:8px}
.dc-item{border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.2));border-radius:8px;padding:8px}
.dc-link{color:var(--dsw-alias-brand-primary,#4f6bed);text-decoration:none;word-break:break-all}
.dc-link:hover{text-decoration:underline}
.dc-check{display:flex;align-items:center;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary,#666)}
.dc-spacer{flex:1}
@media(max-width:420px){.dc-grid{grid-template-columns:1fr}}
`;

    const MAIN_SYSTEMS = [
      ["bazi", "八字"],
      ["ziwei", "紫微"],
      ["western", "西占"],
      ["vedic", "吠陀"],
      ["arabic", "七政四余"],
    ];
    const MORE_SYSTEMS = [
      ["qimen", "奇门"],
      ["liuyao", "六爻"],
      ["meihua", "梅花"],
      ["daliuren", "大六壬"],
      ["xiaoliuren", "小六壬"],
      ["almanac", "黄历"],
      ["tarot", "塔罗"],
      ["taiyi", "太乙"],
    ];
    const ALL_SYSTEMS = [...MAIN_SYSTEMS, ...MORE_SYSTEMS];

    async function api(path, init) {
      const response = await fetch(path, init);
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok === false) {
        const detail = data?.error?.message ?? `HTTP ${response.status}`;
        throw new Error(detail);
      }
      return data;
    }

    function safeHttpUrl(value) {
      const text = String(value ?? "").trim();
      if (!text) return "";
      try {
        const url = new URL(text, window.location?.origin ?? "http://localhost");
        return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
      } catch {
        return "";
      }
    }

    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      componentDidCatch(error) {
        console.error("[destiny-compass] panel crashed", error);
      }
      render() {
        if (this.state.error) {
          return h(
            "div",
            { className: "dc-root" },
            h(
              "div",
              { className: "dc-card" },
              h("div", { className: "dc-title" }, "命理罗盘出错了"),
              h(
                "div",
                { className: "dc-error", role: "alert" },
                String(this.state.error?.message ?? this.state.error),
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dc-btn",
                  onClick: () => this.setState({ error: null }),
                },
                "重试",
              ),
            ),
          );
        }
        return this.props.children;
      }
    }

    function Field(props) {
      return h(
        "label",
        { className: "dc-field" },
        h("span", null, props.label),
        props.children,
      );
    }

    function DestinyPanel() {
      const [status, setStatus] = useState(null);
      const [statusError, setStatusError] = useState("");
      const [statusLoading, setStatusLoading] = useState(false);
      const [form, setForm] = useState({
        name: "",
        gender: "male",
        date: "1990-06-15",
        time: "12:00",
        unknownTime: false,
        timezone: "Asia/Shanghai",
        longitude: "116.4",
        latitude: "39.9",
        locationName: "北京",
        crosscheck: true,
        includeRemote: false,
      });
      const [systems, setSystems] = useState(["bazi", "ziwei", "western"]);
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState("");
      const [report, setReport] = useState(null);
      const [kbQuery, setKbQuery] = useState("");
      const [kbLoading, setKbLoading] = useState(false);
      const [kb, setKb] = useState(null);
      const [experts, setExperts] = useState([]);
      const [expertId, setExpertId] = useState("");
      const [expert, setExpert] = useState(null);
      const [copied, setCopied] = useState("");

      const setField = (key) => (event) => {
        const value =
          event.target.type === "checkbox" ? event.target.checked : event.target.value;
        setForm((current) => ({ ...current, [key]: value }));
      };

      const toggleSystem = (id) => {
        setSystems((current) =>
          current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id],
        );
      };

      const loadStatus = useCallback(async () => {
        setStatusLoading(true);
        setStatusError("");
        try {
          const [statusData, expertsData] = await Promise.all([
            api("/dsh-destiny-compass/status"),
            api("/dsh-destiny-compass/experts").catch(() => null),
          ]);
          setStatus(statusData);
          if (expertsData && Array.isArray(expertsData.experts)) {
            setExperts(expertsData.experts);
          }
        } catch (err) {
          setStatusError(err instanceof Error ? err.message : String(err));
        } finally {
          setStatusLoading(false);
        }
      }, []);

      useEffect(() => {
        loadStatus();
      }, [loadStatus]);

      const generate = useCallback(async () => {
        setError("");
        setReport(null);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
          setError("出生日期必须是 YYYY-MM-DD。");
          return;
        }
        if (!systems.length) {
          setError("至少选择一个体系。");
          return;
        }
        setLoading(true);
        try {
          const payload = {
            mode: "natal",
            subject: {
              name: form.name.trim() || undefined,
              gender: form.gender,
              birth: {
                date: form.date,
                time: form.unknownTime ? null : form.time,
                timezone: form.timezone.trim() || "Asia/Shanghai",
                longitude: Number(form.longitude) || 116.4,
                latitude: Number(form.latitude) || 39.9,
                gender: form.gender,
                calendar: "solar",
                unknownTime: form.unknownTime,
                locationName: form.locationName.trim() || "北京",
              },
            },
            systems,
            options: {
              crosscheck: form.crosscheck,
              includeAlmanac: false,
              includeMethodology: true,
              includeLiuyue: false,
              includeRemote: form.includeRemote,
            },
          };
          const data = await api("/dsh-destiny-compass/report", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });
          setReport(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setLoading(false);
        }
      }, [form, systems]);

      const searchKb = useCallback(async () => {
        const query = kbQuery.trim();
        if (!query) return;
        setKbLoading(true);
        setKb(null);
        setError("");
        try {
          const data = await api("/dsh-destiny-compass/kb", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ query, limit: 4 }),
          });
          setKb(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setKbLoading(false);
        }
      }, [kbQuery]);

      const selectExpert = useCallback(async (id) => {
        setExpertId(id);
        setExpert(null);
        setCopied("");
        try {
          const data = await api(
            `/dsh-destiny-compass/experts?id=${encodeURIComponent(id)}`,
          );
          setExpert(data.expert ?? null);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }, []);

      const copyExpert = useCallback(async () => {
        if (!expert?.system) return;
        try {
          await navigator.clipboard.writeText(expert.system);
          setCopied("已复制");
          window.setTimeout(() => setCopied(""), 1500);
        } catch {
          setCopied("复制失败");
        }
      }, [expert]);

      const downloadHtml = useCallback(() => {
        if (!report?.html) return;
        const blob = new Blob([report.html], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `destiny-report-${Date.now()}.html`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, [report]);

      const health = status?.health ?? {};
      const kbStatus = status?.kb ?? {};

      return h(
        "div",
        { className: "dc-root" },
        h("style", null, CSS),

        h(
          "div",
          { className: "dc-card" },
          h(
            "div",
            { className: "dc-head" },
            h("div", { className: "dc-title" }, "命理罗盘 Lite"),
            h(
              "div",
              { className: "dc-row" },
              h(
                "span",
                { className: `dc-badge ${health.version ? "ok" : "warn"}` },
                health.version ? `v${health.version}` : "未连接",
              ),
              health.enabledProviders
                ? h("span", { className: "dc-badge" }, `${health.enabledProviders} providers`)
                : null,
              h(
                "button",
                {
                  type: "button",
                  className: "dc-btn",
                  onClick: loadStatus,
                  disabled: statusLoading,
                },
                statusLoading ? "刷新中…" : "刷新",
              ),
            ),
          ),
          statusError
            ? h("div", { className: "dc-error", role: "alert" }, `服务状态：${statusError}`)
            : h(
                "div",
                { className: "dc-muted" },
                `IMA ${health.imaConfigured ? "已配置" : "未配置"} · OCR ${
                  kbStatus.ocrAvailable ? "可用" : "不可用"
                } · ${status?.baseUrl ?? ""}`,
              ),
        ),

        h(
          "div",
          { className: "dc-card" },
          h("div", { className: "dc-title" }, "本命排盘"),
          h(
            "div",
            { className: "dc-grid" },
            h(
              Field,
              { label: "姓名（可选）" },
              h("input", {
                className: "dc-input",
                value: form.name,
                onChange: setField("name"),
                placeholder: "如：张三",
              }),
            ),
            h(
              Field,
              { label: "性别" },
              h(
                "select",
                { className: "dc-select", value: form.gender, onChange: setField("gender") },
                h("option", { value: "male" }, "男"),
                h("option", { value: "female" }, "女"),
                h("option", { value: "unknown" }, "不填"),
              ),
            ),
            h(
              Field,
              { label: "出生日期" },
              h("input", {
                className: "dc-input",
                type: "date",
                value: form.date,
                onChange: setField("date"),
              }),
            ),
            h(
              Field,
              { label: "出生时间" },
              h("input", {
                className: "dc-input",
                type: "time",
                value: form.time,
                onChange: setField("time"),
                disabled: form.unknownTime,
              }),
            ),
            h(
              Field,
              { label: "时区" },
              h("input", {
                className: "dc-input",
                value: form.timezone,
                onChange: setField("timezone"),
              }),
            ),
            h(
              Field,
              { label: "出生地" },
              h("input", {
                className: "dc-input",
                value: form.locationName,
                onChange: setField("locationName"),
              }),
            ),
            h(
              Field,
              { label: "经度" },
              h("input", {
                className: "dc-input",
                type: "number",
                step: "0.0001",
                value: form.longitude,
                onChange: setField("longitude"),
              }),
            ),
            h(
              Field,
              { label: "纬度" },
              h("input", {
                className: "dc-input",
                type: "number",
                step: "0.0001",
                value: form.latitude,
                onChange: setField("latitude"),
              }),
            ),
          ),
          h(
            "label",
            { className: "dc-check" },
            h("input", {
              type: "checkbox",
              checked: form.unknownTime,
              onChange: setField("unknownTime"),
            }),
            "出生时辰未知（八字不排时柱，紫微/西占会提示缺时辰）",
          ),
          h(
            "div",
            { className: "dc-row" },
            MAIN_SYSTEMS.map(([id, label]) =>
              h(
                "button",
                {
                  key: id,
                  type: "button",
                  className: `dc-chip ${systems.includes(id) ? "active" : ""}`,
                  onClick: () => toggleSystem(id),
                },
                label,
              ),
            ),
          ),
          h(
            "details",
            { className: "dc-details" },
            h("summary", null, "更多体系"),
            h(
              "div",
              { className: "dc-row", style: { marginTop: 6 } },
              MORE_SYSTEMS.map(([id, label]) =>
                h(
                  "button",
                  {
                    key: id,
                    type: "button",
                    className: `dc-chip ${systems.includes(id) ? "active" : ""}`,
                    onClick: () => toggleSystem(id),
                  },
                  label,
                ),
              ),
            ),
          ),
          h(
            "div",
            { className: "dc-row" },
            h(
              "label",
              { className: "dc-check" },
              h("input", {
                type: "checkbox",
                checked: form.crosscheck,
                onChange: setField("crosscheck"),
              }),
              "多体系交叉校验",
            ),
            h(
              "label",
              { className: "dc-check" },
              h("input", {
                type: "checkbox",
                checked: form.includeRemote,
                onChange: setField("includeRemote"),
              }),
              "允许远端 MCP 对照（会发送出生信息）",
            ),
          ),
          h(
            "div",
            { className: "dc-row" },
            h(
              "button",
              {
                type: "button",
                className: "dc-btn dc-btn-primary",
                onClick: generate,
                disabled: loading,
              },
              loading ? "正在排盘…" : "生成报告",
            ),
            safeHttpUrl(report?.webUrl)
              ? h(
                  "a",
                  {
                    className: "dc-btn",
                    href: safeHttpUrl(report.webUrl),
                    target: "_blank",
                    rel: "noreferrer",
                  },
                  "打开网页版",
                )
              : null,
          ),
          error ? h("div", { className: "dc-error", role: "alert" }, error) : null,
        ),

        report
          ? h(
              "div",
              { className: "dc-card" },
              h(
                "div",
                { className: "dc-head" },
                h("div", { className: "dc-title" }, report.title || "命理报告"),
                h(
                  "div",
                  { className: "dc-row" },
                  report.html
                    ? h(
                        "button",
                        { type: "button", className: "dc-btn", onClick: downloadHtml },
                        "下载 HTML",
                      )
                    : null,
                ),
              ),
              h(
                "div",
                { className: "dc-muted" },
                report.meta?.generatedAt
                  ? `生成于 ${new Date(report.meta.generatedAt).toLocaleString()} · 网关 ${
                      report.meta.gatewayVersion ?? ""
                    }`
                  : "",
              ),
              h(
                "div",
                { className: "dc-row" },
                (report.completeness?.provided ?? []).map((item) =>
                  h("span", { key: `p-${item}`, className: "dc-badge ok" }, item),
                ),
                (report.completeness?.missing ?? []).map((item) =>
                  h("span", { key: `m-${item}`, className: "dc-badge warn" }, `缺 ${item}`),
                ),
              ),
              report.charts?.length
                ? h(
                    "table",
                    { className: "dc-table" },
                    h(
                      "thead",
                      null,
                      h(
                        "tr",
                        null,
                        h("th", null, "体系"),
                        h("th", null, "Provider"),
                        h("th", null, "版本"),
                        h("th", null, "说明"),
                      ),
                    ),
                    h(
                      "tbody",
                      null,
                      report.charts.map((chart) =>
                        h(
                          "tr",
                          { key: chart.system },
                          h("td", null, chart.system),
                          h("td", null, chart.provider),
                          h("td", null, chart.engineVersion),
                          h(
                            "td",
                            null,
                            chart.error
                              ? chart.error
                              : (chart.warnings ?? []).join("；") || "—",
                          ),
                        ),
                      ),
                    ),
                  )
                : null,
              h(
                "div",
                { className: "dc-list" },
                (report.sections ?? []).map((section, index) =>
                  h(
                    "details",
                    {
                      key: section.id,
                      className: "dc-details",
                      open: index < 2,
                    },
                    h("summary", null, section.title || section.id),
                    h("pre", { className: "dc-pre" }, section.text || "（无正文）"),
                  ),
                ),
              ),
            )
          : null,

        h(
          "div",
          { className: "dc-card" },
          h("div", { className: "dc-title" }, "知识库检索"),
          h(
            "div",
            { className: "dc-row" },
            h("input", {
              className: "dc-input",
              style: { flex: "1 1 180px" },
              value: kbQuery,
              onChange: (event) => setKbQuery(event.target.value),
              placeholder: "如：盲派做功 / 择日禁忌 / 来因宫",
              onKeyDown: (event) => {
                if (event.key === "Enter") searchKb();
              },
            }),
            h(
              "button",
              {
                type: "button",
                className: "dc-btn",
                onClick: searchKb,
                disabled: kbLoading,
              },
              kbLoading ? "检索中…" : "检索",
            ),
          ),
          kb
            ? h(
                "div",
                { className: "dc-list" },
                (kb.items ?? []).length
                  ? kb.items.map((item, index) =>
                      h(
                        "div",
                        { key: `${item.title}-${index}`, className: "dc-item" },
                        h(
                          "div",
                          { className: "dc-row" },
                          h("strong", null, `[${index + 1}] ${item.title}`),
                          h(
                            "span",
                            { className: "dc-badge" },
                            item.ocrUsed ? "IMA + OCR" : "IMA 实时",
                          ),
                        ),
                        h(
                          "pre",
                          { className: "dc-pre" },
                          String(item.text ?? "").slice(0, 700),
                        ),
                        safeHttpUrl(item.url)
                          ? h(
                              "a",
                              {
                                className: "dc-link",
                                href: safeHttpUrl(item.url),
                                target: "_blank",
                                rel: "noreferrer",
                              },
                              "来源链接",
                            )
                          : null,
                      ),
                    )
                  : h("div", { className: "dc-muted" }, "没有检索到直接相关条目。"),
              )
            : null,
        ),

        h(
          "div",
          { className: "dc-card" },
          h("div", { className: "dc-title" }, "专家人设"),
          h(
            "div",
            { className: "dc-row" },
            experts.map((item) =>
              h(
                "button",
                {
                  key: item.id,
                  type: "button",
                  className: `dc-chip ${expertId === item.id ? "active" : ""}`,
                  onClick: () => selectExpert(item.id),
                },
                item.name,
              ),
            ),
          ),
          expert
            ? h(
                "div",
                { className: "dc-item" },
                h("div", { className: "dc-row" }, h("strong", null, expert.name)),
                h("div", { className: "dc-muted" }, `${expert.role ?? ""} · ${expert.source ?? ""}`),
                h(
                  "details",
                  { className: "dc-details" },
                  h("summary", null, "查看 system prompt"),
                  h("pre", { className: "dc-pre" }, expert.system ?? ""),
                ),
                h(
                  "div",
                  { className: "dc-row", style: { marginTop: 6 } },
                  h(
                    "button",
                    { type: "button", className: "dc-btn", onClick: copyExpert },
                    "复制人设",
                  ),
                  copied ? h("span", { className: "dc-muted" }, copied) : null,
                ),
              )
            : h(
                "div",
                { className: "dc-muted" },
                "选择专家后读取完整人设；把它交给当前会话模型，即可按该专家口径解读。",
              ),
        ),

        h(
          "div",
          { className: "dc-muted" },
          "命理内容仅供传统文化研究与娱乐参考，不构成医疗、法律、投资或人生决策建议。",
        ),
      );
    }

    return {
      inject: ["betterSidebar"],
      apply(ctx) {
        if (!ctx.betterSidebar || typeof ctx.betterSidebar.registerTab !== "function") {
          console.warn("[destiny-compass] betterSidebar service unavailable");
          return;
        }
        const effect =
          typeof ctx.effect === "function" ? ctx.effect.bind(ctx) : (fn) => fn();
        try {
          effect(() =>
            ctx.betterSidebar.registerTab({
              id: "destiny-compass",
              title: "命理罗盘",
              description: "八字 / 紫微 / 西占排盘，IMA 知识库检索与专家人设",
              icon: h(
                "span",
                { "aria-hidden": "true", style: { fontSize: 15, lineHeight: 1 } },
                "命",
              ),
              order: 60,
              single: true,
              component: () => h(ErrorBoundary, null, h(DestinyPanel)),
            }),
          );
        } catch (error) {
          console.warn("[destiny-compass] sidebar tab registration failed", error);
        }
      },
    };
  },
});
