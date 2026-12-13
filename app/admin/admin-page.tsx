'use client'

import type { FormEvent } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'

type Account = {
  cif: string; number: string; name: string; type: string; currency: 'AED'
  effectiveAvailable: number; preferredCurrency: 'AED'; preferredAvailable: number
  status: string; country: string; nomineeDetails: string; bicCode: string; iban: string
  registeredAddress: string; currentBalance: number; unclearedBalance: number
  taxRegistrationNumber: string; mailingAddress: string
}

type Transaction = {
  id: string; date: string; valueDate: string; narration: string; reference: string
  debit: number; credit: number; balance: number; createdAt: number
}

type AedData = { account: Account; transactions: Transaction[]; openingBalance: number; updatedAt: string }
type Tab = 'balance' | 'transactions'

const emptyTransaction = (): Transaction => ({
  id: '', date: new Date().toISOString().slice(0, 10), valueDate: new Date().toISOString().slice(0, 10),
  narration: '', reference: '', debit: 0, credit: 0, balance: 0, createdAt: Date.now(),
})

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

async function api(init?: RequestInit) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch('/api/admin/aed-account', { ...init, cache: 'no-store', signal: controller.signal })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.error || `Request failed: ${response.status}`)
    return payload as AedData
  } finally {
    window.clearTimeout(timer)
  }
}

export function AdminPage() {
  const [data, setData] = useState<AedData | null>(null)
  const [tab, setTab] = useState<Tab>('balance')
  const [accountDraft, setAccountDraft] = useState<Account | null>(null)
  const [transactionDraft, setTransactionDraft] = useState<Transaction | null>(null)
  const [syncBalances, setSyncBalances] = useState(true)
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setRefreshing(true)
    try {
      setData(await api())
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '無法讀取資料')
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  const transactions = useMemo(() => data?.transactions ?? [], [data])

  async function update(body: object, success: string) {
    setSaving(true)
    setError('')
    try {
      setData(await api({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }))
      setNotice(success)
      window.setTimeout(() => setNotice(''), 3500)
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '保存失敗')
      return false
    } finally {
      setSaving(false)
    }
  }

  async function saveAccount(event: FormEvent) {
    event.preventDefault()
    if (!accountDraft) return
    const account = syncBalances ? {
      ...accountDraft,
      effectiveAvailable: accountDraft.currentBalance,
      preferredAvailable: accountDraft.currentBalance,
    } : accountDraft
    if (await update({ type: 'account', account }, 'AED 帳戶與餘額資料已更新，客戶端將自動同步。')) setAccountDraft(null)
  }

  async function saveTransaction(event: FormEvent) {
    event.preventDefault()
    if (!transactionDraft) return
    const isEditing = Boolean(transactionDraft.id)
    if (await update({ type: 'transaction', transaction: transactionDraft }, isEditing ? '流水已更新並同步。' : '新流水已添加並同步。')) setTransactionDraft(null)
  }

  async function removeTransaction(transaction: Transaction) {
    if (!window.confirm(`確定刪除 ${transaction.date} 的這筆流水？`)) return
    await update({ type: 'delete-transaction', id: transaction.id }, '流水已刪除，Running Balance 已重新計算。')
  }

  function openAccountEditor() {
    setSyncBalances(true)
    setAccountDraft({
      ...data!.account,
      effectiveAvailable: data!.account.currentBalance,
      preferredAvailable: data!.account.currentBalance,
    })
  }

  if (!data) return <main className="loading"><div className="spinner" /><h1>正在連接 AED 資料…</h1>{error ? <p>{error}</p> : null}<button onClick={() => void load()}>重新連接</button></main>

  const balancesAligned = data.account.currentBalance === data.account.effectiveAvailable && data.account.currentBalance === data.account.preferredAvailable

  return (
    <main className="admin-shell">
      <header className="hero">
        <div><p className="eyebrow">AED DATA CONTROL</p><h1>AED 帳戶管理後台</h1><p>集中管理 Balance Information 與 Transaction Summary，保存後自動同步到客戶端。</p></div>
        <div className="hero-tools"><button className="refresh-button" onClick={() => void load()} disabled={refreshing}>{refreshing ? '刷新中…' : '刷新資料'}</button><div className="connection"><i />同步已連接</div></div>
      </header>

      {notice ? <div className="notice success">{notice}</div> : null}
      {error ? <div className="notice error">{error}</div> : null}

      <nav className="tabs">
        <button className={tab === 'balance' ? 'active' : ''} onClick={() => setTab('balance')}>帳戶與餘額</button>
        <button className={tab === 'transactions' ? 'active' : ''} onClick={() => setTab('transactions')}>交易流水 <b>{transactions.length}</b></button>
      </nav>

      {tab === 'balance' ? <section className="panel">
        <div className="panel-heading"><div><h2>Balance Information</h2><p>AED 帳戶資料與餘額；交易變動後三項主要餘額會自動保持一致。</p></div><div className="heading-actions"><span className={balancesAligned ? 'sync-badge ok' : 'sync-badge warning'}>{balancesAligned ? '餘額已同步' : '餘額待同步'}</span><button className="primary" onClick={openAccountEditor}>編輯全部資料</button></div></div>
        <div className="balance-overview">
          <article><span>Current Balance</span><strong>AED {money.format(data.account.currentBalance)}</strong><small>由流水自動更新，也可手動設定</small></article>
          <article><span>Effective Available Balance</span><strong>AED {money.format(data.account.effectiveAvailable)}</strong><small>客戶端 Account Summary 顯示</small></article>
          <article><span>Uncleared Balance</span><strong>AED {money.format(data.account.unclearedBalance)}</strong><small>未結算餘額</small></article>
          <article><span>Transaction Summary</span><strong>{transactions.length} 筆</strong><small>Running Balance 已自動計算</small></article>
        </div>
        <dl className="details">
          <div><dt>Account Number</dt><dd>{data.account.number}</dd></div><div><dt>Account Name</dt><dd>{data.account.name}</dd></div>
          <div><dt>CIF</dt><dd>{data.account.cif}</dd></div><div><dt>Account Type</dt><dd>{data.account.type}</dd></div>
          <div><dt>IBAN</dt><dd>{data.account.iban}</dd></div><div><dt>BIC Code</dt><dd>{data.account.bicCode}</dd></div>
          <div><dt>Status</dt><dd><span className="status">{data.account.status}</span></dd></div><div><dt>Country</dt><dd>{data.account.country}</dd></div>
        </dl>
      </section> : null}

      {tab === 'transactions' ? <section className="panel">
        <div className="panel-heading"><div><h2>Transaction Summary</h2><p>最新流水顯示在最上方；Running Balance 會按日期及收支自動重算。</p></div><button className="primary" onClick={() => setTransactionDraft(emptyTransaction())}>＋ 新增流水</button></div>
        <div className="table-wrap"><table><thead><tr><th>交易日期</th><th>交易說明</th><th>參考編號</th><th>支出</th><th>收入</th><th>Running Balance</th><th>操作</th></tr></thead>
          <tbody>{transactions.map((item) => <tr key={item.id}><td>{item.date.split('-').reverse().join('-')}<small>Value {item.valueDate.split('-').reverse().join('-')}</small></td><td className="narration" title={item.narration}>{item.narration || '—'}</td><td>{item.reference || '—'}</td><td>{money.format(item.debit)}</td><td>{money.format(item.credit)}</td><td className="running">{money.format(item.balance)}</td><td className="actions"><button onClick={() => setTransactionDraft({ ...item })}>編輯</button><button className="danger" onClick={() => void removeTransaction(item)}>刪除</button></td></tr>)}</tbody>
        </table></div>
      </section> : null}

      {accountDraft ? <div className="modal-backdrop"><form className="modal wide" onSubmit={saveAccount}><ModalHeader title="編輯 AED 全部資料" onClose={() => setAccountDraft(null)} />
        <div className="form-section"><div className="form-section-heading"><h3>Balance Information</h3><label className="sync-option"><input type="checkbox" checked={syncBalances} onChange={(event) => { const checked = event.target.checked; setSyncBalances(checked); if (checked) setAccountDraft({ ...accountDraft, effectiveAvailable: accountDraft.currentBalance, preferredAvailable: accountDraft.currentBalance }) }} /><span>Current、Effective、Preferred 保持同步</span></label></div><div className="form-grid">
          <NumberField label="Current Balance" value={accountDraft.currentBalance} onChange={(value) => setAccountDraft({ ...accountDraft, currentBalance: value, ...(syncBalances ? { effectiveAvailable: value, preferredAvailable: value } : {}) })} />
          <NumberField label="Effective Available Balance" value={accountDraft.effectiveAvailable} onChange={(value) => setAccountDraft({ ...accountDraft, effectiveAvailable: value })} disabled={syncBalances} />
          <NumberField label="Preferred Available" value={accountDraft.preferredAvailable} onChange={(value) => setAccountDraft({ ...accountDraft, preferredAvailable: value })} disabled={syncBalances} />
          <NumberField label="Uncleared Balance" value={accountDraft.unclearedBalance} onChange={(value) => setAccountDraft({ ...accountDraft, unclearedBalance: value })} />
          <TextField label="Account Status" value={accountDraft.status} onChange={(value) => setAccountDraft({ ...accountDraft, status: value })} />
          <TextField label="Tax Registration Number" value={accountDraft.taxRegistrationNumber} onChange={(value) => setAccountDraft({ ...accountDraft, taxRegistrationNumber: value })} />
          <TextField label="Mailing Address" value={accountDraft.mailingAddress} onChange={(value) => setAccountDraft({ ...accountDraft, mailingAddress: value })} wide />
        </div></div>
        <div className="form-section"><h3>Account Information</h3><div className="form-grid">
          <TextField label="CIF" value={accountDraft.cif} onChange={(value) => setAccountDraft({ ...accountDraft, cif: value })} /><TextField label="Account Number" value={accountDraft.number} onChange={(value) => setAccountDraft({ ...accountDraft, number: value })} />
          <TextField label="Account Name" value={accountDraft.name} onChange={(value) => setAccountDraft({ ...accountDraft, name: value })} /><TextField label="Account Type" value={accountDraft.type} onChange={(value) => setAccountDraft({ ...accountDraft, type: value })} />
          <TextField label="IBAN" value={accountDraft.iban} onChange={(value) => setAccountDraft({ ...accountDraft, iban: value })} /><TextField label="BIC Code" value={accountDraft.bicCode} onChange={(value) => setAccountDraft({ ...accountDraft, bicCode: value })} />
          <TextField label="Country" value={accountDraft.country} onChange={(value) => setAccountDraft({ ...accountDraft, country: value })} /><TextField label="Nominee Details" value={accountDraft.nomineeDetails} onChange={(value) => setAccountDraft({ ...accountDraft, nomineeDetails: value })} />
          <TextField label="Registered Address" value={accountDraft.registeredAddress} onChange={(value) => setAccountDraft({ ...accountDraft, registeredAddress: value })} wide />
        </div></div><ModalFooter saving={saving} onCancel={() => setAccountDraft(null)} /></form></div> : null}

      {transactionDraft ? <div className="modal-backdrop"><form className="modal" onSubmit={saveTransaction}><ModalHeader title={transactionDraft.id ? '編輯交易流水' : '新增交易流水'} onClose={() => setTransactionDraft(null)} />
        <div className="form-grid modal-fields"><label><span>交易日期</span><input type="date" required value={transactionDraft.date} onChange={(event) => setTransactionDraft({ ...transactionDraft, date: event.target.value })} /></label>
          <label><span>Value Date</span><input type="date" required value={transactionDraft.valueDate} onChange={(event) => setTransactionDraft({ ...transactionDraft, valueDate: event.target.value })} /></label>
          <label className="wide"><span>交易說明</span><textarea rows={4} value={transactionDraft.narration} onChange={(event) => setTransactionDraft({ ...transactionDraft, narration: event.target.value })} /></label>
          <TextField label="參考編號" value={transactionDraft.reference} onChange={(value) => setTransactionDraft({ ...transactionDraft, reference: value })} />
          <NumberField label="支出 Debit" value={transactionDraft.debit} onChange={(value) => setTransactionDraft({ ...transactionDraft, debit: value })} />
          <NumberField label="收入 Credit" value={transactionDraft.credit} onChange={(value) => setTransactionDraft({ ...transactionDraft, credit: value })} />
        </div><div className="smart-note">保存後，系統會按日期順序重新計算每一筆 Running Balance，並自動更新 Current Balance。</div><ModalFooter saving={saving} onCancel={() => setTransactionDraft(null)} /></form></div> : null}
    </main>
  )
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) { return <header className="modal-header"><div><span>AED 管理</span><h2>{title}</h2></div><button type="button" onClick={onClose} aria-label="關閉">×</button></header> }
function ModalFooter({ saving, onCancel }: { saving: boolean; onCancel: () => void }) { return <footer className="modal-footer"><button type="button" onClick={onCancel}>取消</button><button className="primary" disabled={saving}>{saving ? '保存中…' : '保存並同步'}</button></footer> }
function TextField({ label, value, onChange, wide = false }: { label: string; value: string; onChange: (value: string) => void; wide?: boolean }) { return <label className={wide ? 'wide' : ''}><span>{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} /></label> }
function NumberField({ label, value, onChange, disabled = false }: { label: string; value: number; onChange: (value: number) => void; disabled?: boolean }) { return <label><span>{label}</span><input type="number" step="0.01" value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} /></label> }
