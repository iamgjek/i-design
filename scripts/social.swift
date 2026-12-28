// Run from the repository root on macOS with swift scripts/social.swift
import AppKit
let cards = [
 ("home","網站做好了，","接下來呢？","網站卡關救援  /  AI 流程自動化","coffee"),
 ("website-services","網站卡關了？","先救哪一筆單","從客人遇到的問題找解法","coding"),
 ("workflow-assessment","工作做不完？","從一件事開始","免費工作流程評估","coffee"),
 ("tools","免費工具中心","自己先試試","網站自查、費用與工時試算","wave"),
 ("tools-website-checkup","網站自動巡檢","即將推出","先看免費報告範例","think"),
 ("tools-website-audit","網站自動巡檢","免費寄到信箱","貼上網址，看看連結能不能開","think"),
 ("tools-website-checklist","網站沒問題嗎？","八項自己查","找出三件優先確認的事","think"),
 ("tools-automation-time-calculator","每天省幾分鐘，","一年差多少？","流程自動化工時試算","cheer"),
 ("tools-website-cost-calculator","做網站要多少？","第一年算給你看","建置費、網域與主機成本","coding"),
 ("website-deployment","在我電腦能跑，","怎麼上線？","前端部署  /  網域與 HTTPS","coding"),
 ("website-migration","網站搬家，","舊網址怎麼辦？","備份  /  切換與驗收","leave"),
 ("website-security","垃圾信又來了？","先顧好表單","網站防護  /  權限與驗收","think"),
 ("ai-website-rescue","AI 網站救援","修好，測給你看","表單收信  /  手機操作  /  搜尋","coding"),
 ("inquiry-follow-up","詢價不漏接","今天誰來回？","即時通知、自動建檔與提醒","wave"),
 ("website-care","網站上線後，","誰來照看？","外部技術顧問  /  每月陪跑","coffee"),
 ("cases-ai-website-inquiry","按下送出後，","信去哪了？","本站實作  /  詢價表單驗收","coding"),
 ("insights-ai-site-google","AI 網站做好了","Google 找不到？","自查收錄與網頁內容","think"),
 ("insights-vibe-coding-form","表單送出了，","信卻沒收到？","Vibe Coding  /  表單自查","wave"),
 ("insights-traffic-no-inquiries","有人看網站，","怎麼沒人問？","曝光、流量與詢問","coffee"),
 ("insights-form-spam","垃圾信太多，","怎麼辦？","表單防護與誤擋檢查","coding"),
 ("insights-domain-ownership","公司的網址，","誰能續費？","網域管理與帳號交接","think"),
 ("web-design","企業形象網站","怎麼規劃？","從客戶最常問的問題開始","coding"),
 ("one-page-website","一頁式網站","要準備什麼？","服務介紹、費用與詢價入口","wave"),
 ("ai-automation","每天重複的事，","哪些交給 AI？","文件整理  /  流程自動化","think"),
 ("custom-development","從 Excel 到","多人管理系統","客製開發  /  協作與權限","coding"),
 ("technical-consulting","先聊聊，","再決定怎麼做","技術顧問  /  系統選型與評估","coffee"),
 ("pricing","網站卡關救援","要花多少錢？","服務費用與報價比較","think"),
 ("cases","實作案例","詢價怎麼接？","網站驗收  /  電商結帳  /  流程自動化","cheer"),
 ("cases-ecommerce-checkout","海外購物，","規格還要重選？","跨境電商  /  嵌入式結帳體驗","coffee"),
 ("cases-tourism-membership","走逛小島，","集滿三枚章","觀光網站  /  懶豆的旅行集章卡","cheer"),
 ("cases-land-search","兩筆土地，","幾位持有人？","土地情資  /  雙向搜尋","think"),
 ("cases-membership-rebuild","會員搬家，","點數去哪了？","會員重建  /  移轉核對","coding"),
 ("cases-ai-site-assistant","一句話，","改哪個網站？","AI 網站助手  /  變更預覽","wave"),
 ("cases-warehouse-automation","要出貨 170 件，","先拆哪一板？","智慧倉儲  /  零數優先出庫試算","cheer"),
 ("cases-ai-risk-screening","名字一樣，","就是同一人嗎？","AI 風險審查  /  同名人物比對","think"),
 ("cases-shopee2multi","換個賣場，","商品重填一次？","Shopee2Multi  /  商品規格轉檔","coding"),
 ("cases-website-from-zero","網站從零上線，","然後呢？","i-design 建站實錄  /  10 個步驟","coding"),
 ("cases-ai-customer-service","電話掛了，","下一步誰接手？","AI 語音訪談  /  客服平台整合","wave"),
 ("insights","知識專欄","從哪裡開始？","網站自查  /  自動化評估","coffee"),
 ("insights-excel-to-system","Excel 還能用，","要換系統嗎？","多人協作  /  訂單管理","coding"),
 ("insights-ai-customer-service","AI 客服，","先試哪一段？","導入評估  /  人工複核","think"),
 ("insights-website-brief","做網站前，","先準備什麼？","網站詢價  /  需求清單","wave"),
 ("insights-daily-excel-report","每天做報表，","又要貼一次？","Excel 日報  /  合併與核對","coding"),
 ("insights-repeat-questions","這個問題，","今天回幾次了？","客服回覆  /  常見問題整理","wave"),
 ("insights-quote-template","改一個數量，","報價整份重做？","報價範本  /  版本管理","think"),
 ("insights-staff-handover","同事離職了，","檔案在哪裡？","工作交接  /  接手練習","coffee"),
 ("insights-website-cost","做一個網站，","要準備多少錢？","建站指南  /  第一年與續約費","think"),
 ("insights-domain-name","買網址之前，","先念給朋友聽","建站指南  /  網域命名與續約","wave"),
 ("insights-website-hosting","架網站一定要","自己租主機嗎？","建站指南  /  前端與後端","coding"),
 ("insights-google-indexing","網站上線了，","Google 找不到？","建站指南  /  收錄與曝光","cheer"),
 ("insights-order-inbox","三個地方接單，","到底有幾筆？","訂單彙整  /  重複核對","cheer"),
 ("insights-line-orders","LINE 接單，","又漏了一筆？","接單確認  /  改單交接","think"),
 ("insights-form-autofill","同一份資料，","要填幾次？","表單自動帶入  /  人工核對","coding"),
 ("insights-automation-checklist","值得寫一支","程式嗎？","試算每月能省下多少工時","think"),
 ("cases-insurance-automation","看護工投保","一次填兩張表","實作案例  /  PDF 文件自動化","coding"),
 ("about","你好，我是 Ian","討厭的「厭」","設計師  /  前端工程師  /  產品經理","coffee"),
 ("faq","第一次合作，","想先問什麼？","費用  /  時程  /  合作方式","wave"),
 ("terms","服務條款","合作前先看","報價、驗收與保固","coffee"),
 ("privacy","隱私權說明","資料怎麼用？","諮詢信件與網站分析","think")
]
func color(_ hex:Int)->NSColor {
 NSColor(srgbRed:CGFloat(hex>>16)/255,green:CGFloat((hex>>8)&255)/255,blue:CGFloat(hex&255)/255,alpha:1)
}
for (file,line1,line2,caption,pose) in cards where CommandLine.arguments.count == 1 || CommandLine.arguments.dropFirst().contains(file) {
 let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:1200,pixelsHigh:630,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 NSGraphicsContext.saveGraphicsState()
 NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:bitmap)
 color(0xfff6e3).setFill()
 NSRect(x:0,y:0,width:1200,height:630).fill()
 color(0xffbf51).setFill()
 NSBezierPath(ovalIn:NSRect(x:710,y:90,width:445,height:445)).fill()
 let bean=NSImage(contentsOfFile:"public/lazy-bean/"+pose+".svg")!
 bean.draw(in:NSRect(x:695,y:82,width:475,height:475))
 func label(_ s:String,_ y:CGFloat,_ size:CGFloat,_ ink:Int){
 let font=NSFont(name:"PingFangTC-Semibold",size:size) ?? NSFont.boldSystemFont(ofSize:size)
 let a:[NSAttributedString.Key:Any]=[.font:font,.foregroundColor:color(ink)]
 assert((s as NSString).size(withAttributes:a).width<660)
 (s as NSString).draw(at:NSPoint(x:68,y:y),withAttributes:a)
 }
 label("i-design  ✳",495,48,0x203454)
 label(line1,308,77,0x291d16)
 label(line2,203,77,0x291d16)
 color(0xfb5a26).setFill()
 NSRect(x:70,y:162,width:90,height:10).fill()
 label(caption,70,30,0x203454)
 NSGraphicsContext.restoreGraphicsState()
 try bitmap.representation(using:.jpeg,properties:[.compressionFactor:0.89])!.write(to:URL(fileURLWithPath:"public/social/"+file+".jpg"))
}
