import { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Flag,
  FolderOpen,
  History,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react'
import './App.css'

const SAMPLE_COMPLAINTS = [
  {
    id: 'GRV-24-00101',
    date: '2026-11-21',
    closedDate: '2026-11-22',
    district: 'Bhopal',
    ward: 'Ward 12 - Shivaji Nagar',
    department: 'Water Supply / PHE',
    text: 'नल में पानी का pressure बहुत कम है, पिछले हफ़्ते से यही दिक्कत है।',
    closureDays: 1,
    remark: 'Issue cleared',
    status: 'Closed',
    officer: 'R. Verma',
    auditState: 'Pending',
  },
  {
    id: 'GRV-24-00102',
    date: '2026-11-24',
    closedDate: '2026-11-24',
    district: 'Bhopal',
    ward: 'Ward 12 - Shivaji Nagar',
    department: 'Water Supply / PHE',
    text: 'No water supply since Monday morning in lane 4.',
    closureDays: 0,
    remark: 'Done',
    status: 'Closed',
    officer: 'S. Singh',
    auditState: 'Pending',
  },
  {
    id: 'GRV-24-00103',
    date: '2026-11-28',
    closedDate: '2026-11-29',
    district: 'Bhopal',
    ward: 'Ward 12 - Shivaji Nagar',
    department: 'Water Supply / PHE',
    text: 'Paani bilkul nahi aa raha, complaint pehle bhi ki thi, phir band ho gaya.',
    closureDays: 1,
    remark: 'Resolved',
    status: 'Closed',
    officer: 'R. Verma',
    auditState: 'Pending',
  },
  {
    id: 'GRV-24-00104',
    date: '2026-11-22',
    closedDate: '2026-11-25',
    district: 'Indore',
    ward: 'Ward 08 - Market Chowk',
    department: 'Municipal / Sanitation',
    text: 'Open drain overflowing next to the primary school entrance.',
    closureDays: 3,
    remark: 'Drain desilted, silt lifted, and geo-tagged site photo uploaded.',
    status: 'Closed',
    officer: 'N. Ali',
    auditState: 'Verified',
  },
  {
    id: 'GRV-24-00105',
    date: '2026-11-23',
    closedDate: '2026-11-23',
    district: 'Indore',
    ward: 'Ward 08 - Market Chowk',
    department: 'Municipal / Sanitation',
    text: 'कूड़ा गाड़ी तीन दिन से नहीं आई है। गली में बहुत गंदगी है।',
    closureDays: 0,
    remark: 'Cleared',
    status: 'Closed',
    officer: 'M. Khan',
    auditState: 'Pending',
  },
  {
    id: 'GRV-24-00106',
    date: '2026-11-26',
    closedDate: '2026-11-27',
    district: 'Indore',
    ward: 'Ward 08 - Market Chowk',
    department: 'Municipal / Sanitation',
    text: 'Safai nahi hui. Kachra point over capacity hai, regular pickup chahiye.',
    closureDays: 1,
    remark: 'Attended',
    status: 'Closed',
    officer: 'K. Sharma',
    auditState: 'Pending',
  },
  {
    id: 'GRV-24-00107',
    date: '2026-11-20',
    closedDate: '2026-11-26',
    district: 'Bhopal',
    ward: 'Ward 21 - Lake View',
    department: 'Electricity / Distribution',
    text: 'Street light outside house 44 is not working after transformer repair.',
    closureDays: 6,
    remark: 'LED fixture replaced and feeder voltage tested at 228V.',
    status: 'Closed',
    officer: 'A. Yadav',
    auditState: 'Verified',
  },
  {
    id: 'GRV-24-00108',
    date: '2026-11-25',
    closedDate: '2026-11-26',
    district: 'Sehore',
    ward: 'Ward 03 - Rajendra Nagar',
    department: 'Water Supply / PHE',
    text: 'पानी से बदबू आ रही है और रंग भी पीला है, बच्चों को परेशानी हो रही।',
    closureDays: 1,
    remark: 'Pipeline flushed',
    status: 'Closed',
    officer: 'P. Mishra',
    auditState: 'Pending',
  },
]

const THEME_RULES = [
  ['pressure', 'Low Water Pressure'],
  ['नल', 'Low Water Pressure'],
  ['no water', 'Water Supply Outage'],
  ['water supply', 'Water Supply Outage'],
  ['paani', 'Water Supply Outage'],
  ['पानी', 'Water Supply Outage'],
  ['बदबू', 'Contaminated Water'],
  ['पीला', 'Contaminated Water'],
  ['contaminated', 'Contaminated Water'],
  ['garbage', 'Waste Collection Delay'],
  ['waste', 'Waste Collection Delay'],
  ['कूड़ा', 'Waste Collection Delay'],
  ['kachra', 'Waste Collection Delay'],
  ['safai', 'Waste Collection Delay'],
  ['drain', 'Open Drain / Sewage'],
  ['sewage', 'Open Drain / Sewage'],
  ['नाली', 'Open Drain / Sewage'],
  ['street light', 'Streetlight Fault'],
  ['light', 'Streetlight Fault'],
  ['power', 'Power Outage'],
  ['बिजली', 'Power Outage'],
]

const VAGUE_REMARK = /^(done|cleared|resolved|attended|fixed|completed|issue cleared|ok|closed)[.! ]*$/i

function detectIssue(text) {
  const lower = (text || '').toLowerCase()
  const match = THEME_RULES.find(([kw]) => lower.includes(kw))
  return match ? match[1] : 'General Civic Issue'
}

function isSuspiciousClosure(item, repeatCount) {
  const remark = (item.remark || '').trim()
  const fastClose = item.status === 'Closed' && Number(item.closureDays) <= 1
  const weakRemark = remark.length < 18 || VAGUE_REMARK.test(remark)
  return (fastClose && weakRemark) || (repeatCount >= 2 && weakRemark)
}

function parseCSVLine(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseCSV(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length < 2) return []

  const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase())
  const idx = (names) => headers.findIndex((h) => names.some((n) => h.includes(n)))

  const idIdx = idx(['id', 'ticket', 'complaint_id'])
  const dateIdx = idx(['date', 'opened', 'created'])
  const closedIdx = idx(['closed', 'resolved_date'])
  const distIdx = idx(['district', 'city'])
  const wardIdx = idx(['ward', 'location', 'area'])
  const deptIdx = idx(['department', 'dept', 'service'])
  const textIdx = idx(['text', 'description', 'complaint', 'grievance', 'issue'])
  const daysIdx = idx(['days', 'closure_days', 'tat'])
  const remarkIdx = idx(['remark', 'action', 'comment'])
  const statusIdx = idx(['status'])
  const officerIdx = idx(['officer', 'assignee'])

  return lines.slice(1).map((line, i) => {
    const cols = parseCSVLine(line)
    const complaintText =
      (textIdx >= 0 ? cols[textIdx] : cols[1]) || 'Civic service complaint'
    return {
      id: (idIdx >= 0 && cols[idIdx]) || `CSV-${String(i + 1).padStart(4, '0')}`,
      date: (dateIdx >= 0 && cols[dateIdx]) || '2026-11-28',
      closedDate: (closedIdx >= 0 && cols[closedIdx]) || '2026-11-29',
      district: (distIdx >= 0 && cols[distIdx]) || 'Bhopal',
      ward: (wardIdx >= 0 && cols[wardIdx]) || 'Ward 01 - Central',
      department: (deptIdx >= 0 && cols[deptIdx]) || 'General Civic Dept',
      text: complaintText,
      closureDays: Number(daysIdx >= 0 ? cols[daysIdx] : 1) || 0,
      remark: (remarkIdx >= 0 && cols[remarkIdx]) || 'No remark recorded',
      status: (statusIdx >= 0 && cols[statusIdx]) || 'Closed',
      officer: (officerIdx >= 0 && cols[officerIdx]) || 'Field Officer',
      auditState: 'Pending',
    }
  })
}

export default function App() {
  const fileInputRef = useRef(null)
  const [records, setRecords] = useState(SAMPLE_COMPLAINTS)
  const [fileName, setFileName] = useState('sample_181_grievances.csv')
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All Departments')
  const [onlyFlagged, setOnlyFlagged] = useState(false)
  const [selectedId, setSelectedId] = useState(SAMPLE_COMPLAINTS[0].id)
  const [banner, setBanner] = useState('')

  const departments = useMemo(() => {
    const set = new Set(records.map((r) => r.department))
    return ['All Departments', ...Array.from(set)]
  }, [records])

  const enriched = useMemo(() => {
    const groupCounts = new Map()
    records.forEach((r) => {
      const issue = detectIssue(r.text)
      const key = `${r.ward}|||${r.department}|||${issue}`
      groupCounts.set(key, (groupCounts.get(key) || 0) + 1)
    })

    return records.map((r) => {
      const issue = detectIssue(r.text)
      const key = `${r.ward}|||${r.department}|||${issue}`
      const repeatCount = groupCounts.get(key) || 1
      const suspicious = isSuspiciousClosure(r, repeatCount)
      return {
        ...r,
        issue,
        repeatCount,
        suspicious,
      }
    })
  }, [records])

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter((r) => {
      const deptMatch =
        deptFilter === 'All Departments' || r.department === deptFilter
      const flagMatch = !onlyFlagged || r.suspicious || r.repeatCount >= 2
      const queryMatch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.ward.toLowerCase().includes(q) ||
        r.issue.toLowerCase().includes(q) ||
        r.text.toLowerCase().includes(q) ||
        r.remark.toLowerCase().includes(q)
      return deptMatch && flagMatch && queryMatch
    })
  }, [enriched, deptFilter, onlyFlagged, search])

  const selectedItem = useMemo(() => {
    return (
      enriched.find((r) => r.id === selectedId) ||
      visibleRows[0] ||
      enriched[0] ||
      null
    )
  }, [enriched, visibleRows, selectedId])

  const relatedHistory = useMemo(() => {
    if (!selectedItem) return []
    return enriched.filter(
      (r) =>
        r.ward === selectedItem.ward &&
        r.department === selectedItem.department &&
        r.issue === selectedItem.issue
    )
  }, [enriched, selectedItem])

  const stats = useMemo(() => {
    const repeatKeys = new Set(
      enriched
        .filter((r) => r.repeatCount >= 2)
        .map((r) => `${r.ward}|||${r.department}|||${r.issue}`)
    )
    const suspiciousCount = enriched.filter((r) => r.suspicious).length
    const verifiedCount = enriched.filter(
      (r) => r.auditState === 'Verified'
    ).length
    const reopenedCount = enriched.filter(
      (r) => r.auditState === 'Reopened'
    ).length
    return {
      repeatClusters: repeatKeys.size,
      suspiciousCount,
      verifiedCount,
      reopenedCount,
    }
  }, [enriched])

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const content = String(ev.target?.result || '')
        let parsed = []
        if (file.name.toLowerCase().endsWith('.json')) {
          const json = JSON.parse(content)
          const arr = Array.isArray(json) ? json : json.records || []
          parsed = arr.map((row, idx) => ({
            id: row.id || `JSON-${idx + 1}`,
            date: row.date || '2026-11-28',
            closedDate: row.closedDate || '2026-11-29',
            district: row.district || 'Bhopal',
            ward: row.ward || 'Ward 01 - Central',
            department: row.department || row.dept || 'General Civic Dept',
            text: row.text || row.description || '',
            closureDays: Number(row.closureDays ?? row.days ?? 1),
            remark: row.remark || 'No remark',
            status: row.status || 'Closed',
            officer: row.officer || 'Field Officer',
            auditState: row.auditState || 'Pending',
          }))
        } else {
          parsed = parseCSV(content)
        }

        if (!parsed.length) {
          setBanner('File empty thi ya valid rows nahi mili.')
          return
        }
        setRecords(parsed)
        setFileName(file.name)
        setSelectedId(parsed[0].id)
        setDeptFilter('All Departments')
        setBanner(`Loaded ${parsed.length} records from ${file.name}`)
      } catch {
        setBanner('File read karne mein error aaya — valid CSV ya JSON check karein.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const updateAuditState = (id, nextState) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
            ...r,
            auditState: nextState,
            status: nextState === 'Reopened' ? 'Reopened' : 'Closed',
          }
          : r
      )
    )
    setBanner(`Complaint ${id} marked as ${nextState}.`)
  }

  const downloadSampleCSV = () => {
    const header =
      'id,date,closedDate,district,ward,department,text,closureDays,remark,status,officer'
    const rows = SAMPLE_COMPLAINTS.map((r) =>
      [
        r.id,
        r.date,
        r.closedDate,
        r.district,
        `"${r.ward}"`,
        `"${r.department}"`,
        `"${r.text.replace(/"/g, '""')}"`,
        r.closureDays,
        `"${r.remark.replace(/"/g, '""')}"`,
        r.status,
        `"${r.officer}"`,
      ].join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_181_grievances.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAuditReport = () => {
    const header =
      'id,ward,department,detected_issue,repeat_count,closure_days,suspicious_flag,remark,audit_decision'
    const rows = enriched.map((r) =>
      [
        r.id,
        `"${r.ward}"`,
        `"${r.department}"`,
        `"${r.issue}"`,
        r.repeatCount,
        r.closureDays,
        r.suspicious ? 'YES' : 'NO',
        `"${r.remark.replace(/"/g, '""')}"`,
        r.auditState,
      ].join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'niriksha_audit_report.csv'
    a.click()
    URL.revokeObjectURL(url)
    setBanner('Audit report exported (niriksha_audit_report.csv)')
  }

  return (
    <div className="wb-shell">
      <header className="wb-header">
        <div className="wb-brand">
          <div className="wb-logo">
            <FileSpreadsheet size={18} />
          </div>
          <div>
            <div className="wb-title">NIRIKSHA · Civic Complaint Audit Workbench</div>
            <div className="wb-subtitle">
              CM Helpline 181 · Repeat Cluster & Closure Verification Tool
            </div>
          </div>
        </div>

        <div className="wb-actions">
          <div className="wb-file-pill" title="Active dataset">
            <FolderOpen size={14} />
            <span>{fileName}</span>
            <strong>{records.length} rows</strong>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleFileUpload}
            hidden
          />
          <button
            type="button"
            className="wb-btn wb-btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            Open CSV / JSON
          </button>

          <button
            type="button"
            className="wb-btn wb-btn-secondary"
            onClick={downloadSampleCSV}
          >
            Sample CSV
          </button>

          <button
            type="button"
            className="wb-btn wb-btn-amber"
            onClick={exportAuditReport}
          >
            <Download size={15} />
            Export Audit Report
          </button>
        </div>
      </header>

      {banner && (
        <div className="wb-banner">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')}>
            <X size={14} />
          </button>
        </div>
      )}

      <main className="wb-main">
        <section className="wb-summary-grid">
          <div className="wb-stat-card">
            <div className="wb-stat-top">
              <span>Repeat Location / Issue Groups</span>
              <Flag size={16} className="text-amber" />
            </div>
            <div className="wb-stat-num">{stats.repeatClusters} groups</div>
            <div className="wb-stat-note">
              Same ward + department + issue recurring ≥ 2 times
            </div>
          </div>

          <div className="wb-stat-card">
            <div className="wb-stat-top">
              <span>Suspicious Fast Closures</span>
              <AlertTriangle size={16} className="text-amber" />
            </div>
            <div className="wb-stat-num text-amber">
              {stats.suspiciousCount} cases
            </div>
            <div className="wb-stat-note">
              Closed in ≤ 1 day with vague or incomplete remark
            </div>
          </div>

          <div className="wb-stat-card">
            <div className="wb-stat-top">
              <span>Verified Closures</span>
              <CheckCircle2 size={16} className="text-teal" />
            </div>
            <div className="wb-stat-num text-teal">
              {stats.verifiedCount} items
            </div>
            <div className="wb-stat-note">
              Confirmed by auditor with adequate closure proof
            </div>
          </div>

          <div className="wb-stat-card">
            <div className="wb-stat-top">
              <span>Sent Back / Reopened</span>
              <RotateCcw size={16} className="text-rose" />
            </div>
            <div className="wb-stat-num text-rose">
              {stats.reopenedCount} items
            </div>
            <div className="wb-stat-note">
              Flagged for field re-inspection before closure
            </div>
          </div>
        </section>

        <section className="wb-workspace">
          <div className="wb-table-panel">
            <div className="wb-table-toolbar">
              <div>
                <h2>Complaints for Audit</h2>
                <p>Click any complaint row to inspect repeat history & take action</p>
              </div>

              <div className="wb-filters">
                <div className="wb-search">
                  <Search size={14} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search ID, ward, issue, remark..."
                  />
                </div>

                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="wb-select"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <label className="wb-checkbox">
                  <input
                    type="checkbox"
                    checked={onlyFlagged}
                    onChange={(e) => setOnlyFlagged(e.target.checked)}
                  />
                  <span>Flagged / Repeat only</span>
                </label>
              </div>
            </div>

            <div className="wb-table-wrap">
              <table className="wb-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Ward</th>
                    <th>Detected Issue</th>
                    <th>Repeat</th>
                    <th>Closure</th>
                    <th>Officer Remark</th>
                    <th>Audit Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const isSelected = selectedItem?.id === row.id
                    return (
                      <tr
                        key={row.id}
                        className={isSelected ? 'selected-row' : ''}
                        onClick={() => setSelectedId(row.id)}
                      >
                        <td className="mono">{row.id}</td>
                        <td>
                          <div className="cell-primary">{row.ward}</div>
                          <div className="cell-sub">{row.department}</div>
                        </td>
                        <td>
                          <div className="cell-primary">{row.issue}</div>
                          {row.suspicious && (
                            <span className="tag tag-amber">Unverified closure</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={`tag ${row.repeatCount >= 2 ? 'tag-amber' : 'tag-neutral'
                              }`}
                          >
                            {row.repeatCount}x
                          </span>
                        </td>
                        <td className="mono">{row.closureDays}d</td>
                        <td className="remark-cell" title={row.remark}>
                          {row.remark}
                        </td>
                        <td>
                          <span
                            className={`tag ${row.auditState === 'Verified'
                              ? 'tag-teal'
                              : row.auditState === 'Reopened'
                                ? 'tag-rose'
                                : 'tag-neutral'
                              }`}
                          >
                            {row.auditState}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                  {!visibleRows.length && (
                    <tr>
                      <td colSpan={7} className="empty-row">
                        No complaints match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="wb-inspector">
            {selectedItem ? (
              <>
                <div className="inspector-head">
                  <div>
                    <span className="inspector-kicker">COMPLAINT INSPECTOR</span>
                    <h3>{selectedItem.id}</h3>
                  </div>
                  <span
                    className={`tag ${selectedItem.auditState === 'Verified'
                      ? 'tag-teal'
                      : selectedItem.auditState === 'Reopened'
                        ? 'tag-rose'
                        : 'tag-amber'
                      }`}
                  >
                    {selectedItem.auditState}
                  </span>
                </div>

                <div className="inspector-meta">
                  <div>
                    <label>Issue Category</label>
                    <strong>{selectedItem.issue}</strong>
                  </div>
                  <div>
                    <label>Ward & District</label>
                    <strong>
                      {selectedItem.ward} ({selectedItem.district})
                    </strong>
                  </div>
                  <div>
                    <label>Department</label>
                    <strong>{selectedItem.department}</strong>
                  </div>
                  <div>
                    <label>Assigned Officer</label>
                    <strong>{selectedItem.officer}</strong>
                  </div>
                </div>

                <div className="inspector-kpis">
                  <div className="kpi-box">
                    <span>Repeat Count</span>
                    <strong>{selectedItem.repeatCount} times</strong>
                  </div>
                  <div className="kpi-box">
                    <span>Closure Time</span>
                    <strong>{selectedItem.closureDays} days</strong>
                  </div>
                </div>

                <div className="inspector-block">
                  <label>Citizen Complaint Text</label>
                  <p>{selectedItem.text}</p>
                </div>

                <div className="inspector-block">
                  <label>Officer Closure Remark</label>
                  <p className="remark-box">“{selectedItem.remark}”</p>
                </div>

                <div className="inspector-block">
                  <label className="history-label">
                    <History size={13} /> Same Location & Issue History (
                    {relatedHistory.length})
                  </label>
                  <div className="history-list">
                    {relatedHistory.map((h) => (
                      <div
                        key={h.id}
                        className={`history-item ${h.id === selectedItem.id ? 'active' : ''
                          }`}
                        onClick={() => setSelectedId(h.id)}
                      >
                        <div className="history-top">
                          <span className="mono">{h.id}</span>
                          <span>{h.date}</span>
                        </div>
                        <div className="history-desc">{h.text}</div>
                        <div className="history-foot">
                          Closed in {h.closureDays}d · Remark: “{h.remark}”
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="inspector-actions">
                  <button
                    type="button"
                    className="wb-btn wb-btn-verify"
                    onClick={() => updateAuditState(selectedItem.id, 'Verified')}
                  >
                    <CheckCircle2 size={16} />
                    Verify Closure
                  </button>
                  <button
                    type="button"
                    className="wb-btn wb-btn-reopen"
                    onClick={() => updateAuditState(selectedItem.id, 'Reopened')}
                  >
                    <RotateCcw size={16} />
                    Reopen Complaint
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-row">Select a complaint to inspect.</div>
            )}
          </aside>
        </section>
      </main>

      <footer className="wb-footer">
        <span>NIRIKSHA Audit Workbench · CM Helpline 181</span>
        <span>
          Decision-support tool for repeat clusters and unverified closures; ground root causes require field/RTI verification.
        </span>
      </footer>
    </div>
  )
}