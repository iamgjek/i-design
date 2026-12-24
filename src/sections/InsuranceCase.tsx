import FaqItem from './FaqItem'
import { CtaButton } from '../components/CtaButton'
import { SectionHead } from '../components/Section'
import RelatedLinks from './RelatedLinks'
import { useState } from 'react'

import PageHead from '../components/PageHead'
import StepsList from '../components/Steps'
import layout from './Guide.module.css'
import styles from './InsuranceCase.module.css'

function FieldExample() {
  const [corrected, setCorrected] = useState(false)
  const name = corrected ? '示範乙' : '示範甲'
  return (
    <div className={styles.demo}>
      <small>欄位示意　/　虛構資料</small>
      <div aria-live="polite" aria-atomic="true">
        <p>
          要保人姓名　<strong>{name}</strong>
        </p>
        <div className={styles.sheets}>
          {['登打需求確認表', '要保書'].map((label) => (
            <div key={label}>
              <b>{label}</b>
              <span>要保人</span>
              <strong>{name}</strong>
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="talk" onClick={() => setCorrected(!corrected)}>
        {corrected ? '還原示範資料' : '試著改一次姓名'} ↻
      </button>
    </div>
  )
}

export default function InsuranceCase() {
  return (
    <>
      <div className={layout.guide}>
        <PageHead
          crumbs={[
            { label: '首頁', href: '/' },
            { label: '實作案例', href: '/cases' },
            { label: '投保文件' },
          ]}
          title={
            <>
              外籍看護工投保，
              <br />
              同一份資料要填幾次？
            </>
          }
          lead="在人力仲介的工作裡，同一位雇主的姓名得分別填進確認表和要保書。只要改了一個字，就得記得回頭找出每一份文件。"
          actions={
            <CtaButton href="#contact">
              聊聊你的表單 ↓
            </CtaButton>
          }
          aside={<FieldExample />}
        >
          <p>
            我把這 2
            張表共用的欄位集中在一個畫面。承辦人核對一次，系統再把資料放到各自的位置，連同附件匯出
            PDF。
          </p>
        </PageHead>
        <div className={layout.example}>
          <small>✳︎　為什麼從這裡開始？</small>
          <p>
            協助雇主準備投保資料，通常是仲介附帶提供的服務。每多接一件，就多一輪抄寫、核對和掃描。這次先處理最容易重做的地方，讓承辦人把時間留給需要判斷的資料差異。
          </p>
        </div>
        <div className={layout.split}>
          <h2>
            從拿到文件，
            <br />
            到交給保險經紀人
          </h2>
          <StepsList
            variant="split"
            items={[
              {
                title: '把重複欄位找出來',
                body: '原本收到多份表單後，承辦人要對照證件逐份填寫。現在先在平台整理雇主和看護工的資料。2 張表即使欄位位置不同，也能共用同一筆輸入',
              },
              {
                title: '把有疑問的地方留給人看',
                body: '我另外做了 OCR 文字辨識原型，比對護照、居留證與聘僱許可函。例如 2 份文件上的姓名拼法不同，就標出差異，讓承辦人回到原件確認',
              },
              {
                title: '一次整理要交付的文件',
                body: '原本要逐張掃描、整理檔案。平台可以產出登打需求確認表與要保書，將上傳的附件接在要保書後面。承辦人核對內容並完成必要的簽章程序後，再交給經紀人',
              },
            ]}
          />
        </div>
        <div className={layout.split}>
          <h2>做到哪一步了？</h2>
          <div>
            <h3>已實作</h3>
            <p>
              表單填寫、附件上傳、PDF
              套版合併與選用的印鑑排版預覽。印鑑預覽只用來檢查位置，沒有代替本人簽章的功能。
            </p>
            <h3 className={styles.next}>仍在驗證</h3>
            <p>
              跨文件辨識與比對目前是原型。正式使用前還需要用空白表單校準位置，並測試模糊掃描、姓名拼法不一致等例外情況。
            </p>
            <p>
              目前沒有實際案件的工時統計。要驗證省下多少時間，可以用同一批去識別化樣本，分別記錄人工與系統流程的登打時間、複核時間和退件重做次數。
            </p>
          </div>
        </div>
        <div className={layout.split}>
          <SectionHead title="常見問題" variant="editorial" />
          <div>
            <FaqItem question="沒有 AI，也能自動填寫 PDF 嗎？">
              <p>
                可以。只要表格版面固定，就能把欄位對應到指定位置。這個專案把 PDF
                套版和文字辨識分開，辨識不清時也可以人工輸入。
              </p>
            </FaqItem>
            <FaqItem question="公司也有很多表單，從哪一張開始？">
              <p>
                挑 2
                張經常一起填的空白表單，把重複欄位圈起來，再找一個常退回修改的例子。免費諮詢只需描述流程，請勿傳送證件、印鑑或真實客戶資料。
              </p>
            </FaqItem>
          </div>
        </div>
        <RelatedLinks
          links={[
            { href: '/insights/automation-checklist', label: '試算每月能省多少工時' },
            { href: '/ai-automation', label: '了解 AI 流程自動化' },
            { href: '/custom-development', label: '了解客製化系統開發' },
          ]}
        />
      </div>
    </>
  )
}
