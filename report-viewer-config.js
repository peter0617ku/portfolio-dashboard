/* 研究報告資料 adapter（portfolio-dashboard） */
(function () {
  "use strict";

  window.REPORT_VIEWER_CONFIG = {
    storageKey: "portfolioDashboardReportPasswordV1",
    manifestUrl: "reports/manifest.enc",
    availabilityUrl: "reports/availability.json",
    readyEvent: "portfolio-reports-ready",
    missingManifestHint: "請先同步研究報告圖片。",
    invalidRequestMessage: "缺少股票代號，無法查詢報告。",

    emptyReportMessage(report, request) {
      const company = request && request.company
        ? request.company
        : (report && report.company) || "";
      const label = company ? `${company}（${request.stockId}）` : request.stockId;
      return `📭 ${label} 尚無同步截圖（可能已賣出、尚未同步或截圖缺漏）`;
    },

    normalizeRequest(request, helpers) {
      const stockId = helpers.normalizeStockId(request && request.stockId);
      if (!stockId) return null;
      return {
        key: stockId,
        stockId,
        company: String(request && request.company ? request.company : "").trim()
      };
    },

    indexManifest(manifest, helpers) {
      const map = new Map();
      const reports = manifest && manifest.reports && typeof manifest.reports === "object"
        ? manifest.reports
        : {};
      Object.keys(reports).forEach((key) => {
        const report = reports[key];
        if (!report || typeof report !== "object" || !Array.isArray(report.images) || !report.images.length) {
          return;
        }
        const stockId = helpers.normalizeStockId(report.stock_id || key);
        if (stockId) map.set(stockId, report);
      });
      return map;
    },

    buildHeader(report, index, helpers) {
      const title = report.company
        ? `${report.company}（${report.stock_id}）`
        : (report.title || report.stock_id || "研究報告");
      const parts = [];
      const meta = helpers.currentImageMeta(report, index);
      const metaBroker = meta && (meta.broker_label || meta.broker || helpers.normalizeReportBroker(meta.broker));
      if (metaBroker) {
        parts.push(metaBroker);
      } else if (Array.isArray(report.broker_labels) && report.broker_labels.length) {
        parts.push(report.broker_labels.join("、"));
      } else if (report.broker_label || report.broker) {
        parts.push(report.broker_label || report.broker);
      }
      const dateDisplay = report.report_date_display || helpers.formatReportDate(report.report_date);
      if (dateDisplay) parts.push(dateDisplay);
      if (Array.isArray(report.images) && report.images.length > 1) {
        parts.push(`第 ${index + 1} / ${report.images.length} 張`);
      }
      return { title, sub: parts.join("｜") };
    }
  };
})();
