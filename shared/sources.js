export const sources = Object.freeze({
  '/': '首頁',
  '/about': '關於 Ian',
  '/faq': '常見問題',
  '/cases/ecommerce-checkout': '跨境電商結帳',
  '/cases/tourism-membership': '觀光會員集章',
  '/cases/land-search': '土地情資搜尋',
  '/cases/membership-rebuild': '會員系統重建',
  '/cases/ai-site-assistant': 'AI 網站管理助手',
  '/cases/warehouse-automation': '智慧倉儲自動化',
  '/cases/ai-risk-screening': 'AI 風險審查',
  '/cases/shopee2multi': '電商商品轉檔',
  '/cases/website-from-zero': '網站從零上線',
  '/cases/ai-customer-service': 'AI 語音與客服整合',
  '/insights/excel-to-system': 'Excel 升級評估',
  '/insights/ai-customer-service': 'AI 客服導入',
  '/insights/website-brief': '網站詢價準備',
  '/insights/line-orders': 'LINE 接單防漏單',
  '/insights/form-autofill': '多份表單自動帶入',
  '/insights/daily-excel-report': 'Excel 日報整理',
  '/insights/repeat-questions': '重複客服問題',
  '/insights/quote-template': '報價單範本',
  '/insights/staff-handover': '離職交接清單',
  '/insights/order-inbox': '多管道訂單彙整',
  '/insights': '知識專欄',
  '/insights/automation-checklist': '自動化評估清單',
  '/cases': '實作案例',
  '/cases/insurance-automation': '看護工投保文件自動化',
  '/web-design': '企業形象網站設計',
  '/one-page-website': '一頁式網站設計',
  '/ai-automation': 'AI 流程自動化',
  '/technical-consulting': '技術顧問',
  '/custom-development': '客製化系統開發',
  '/pricing': '服務費用',
  '/privacy': '隱私權說明',
})
/** @param {unknown} path */
export function sourceName(path) {
  return typeof path === 'string' && Object.hasOwn(sources, path)
    ? sources[/** @type {keyof typeof sources} */ (path)]
    : null
}
