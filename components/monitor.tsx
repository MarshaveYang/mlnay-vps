'use client'
import { useState, useEffect, useRef } from 'react'
import useSWR from 'swr'
import {
  Mountain,
  Server,
  BookOpen,
  Wrench,
  ChevronDown,
  ChevronRight,
  Check,
  Sun,
  Moon,
  X,
} from 'lucide-react'
import initial from '@/public/data/vps.json'
import { Plans, Status, planId, spec, type Plan } from './plans'

const fields = (stale: boolean): [string, (p: Plan) => React.ReactNode][] => [
  ['服务商', (p) => p.providerCN],
  ['地区', (p) => p.locationCN],
  ['CPU', (p) => spec(p.cpu, ' 核')],
  ['内存', (p) => spec(p.ram)],
  ['硬盘', (p) => spec(p.disk)],
  ['月流量', (p) => p.traffic],
  ['带宽', (p) => p.bandwidth],
  ['电信', (p) => p.routeTelecom],
  ['联通', (p) => p.routeUnicom],
  ['移动', (p) => p.routeMobile],
  ['价格', (p) => p.priceOriginal],
  ['折合月费', (p) => '¥' + p.priceMonthlyCNY.toFixed(2)],
  ['库存', (p) => <Status stock={p.inStock} stale={stale} />],
]

const guides = [
  {
    track: '实战手记',
    rows: [
      {
        tag: '手记 02',
        title: '为什么我只推荐这三款 VPS',
        sub: 'YANG',
        href: 'https://blog.mlnay.com/blog/why-three-vps',
      },
    ],
  },
  {
    track: '基线文档',
    rows: [
      {
        tag: '基线 01',
        title: '新手怎么选 VPS：5 步选到合适的三网优化线路套餐',
        sub: 'Muse',
        href: 'https://blog.mlnay.com/blog/how-to-choose-vps',
      },
      {
        tag: '基线 02',
        title: '三网线路 CN2 GIA / 9929 / CMIN2 怎么看',
        sub: 'Muse',
        href: 'https://blog.mlnay.com/blog/china-telecom-routes-cn2-gia-9929-cmin2',
      },
      {
        tag: '基线 03',
        title: '抢补货避坑清单：热门 VPS 缺货时，下单前必查的 8 件事',
        sub: 'Muse',
        href: 'https://blog.mlnay.com/blog/vps-restock-checklist',
      },
    ],
  },
]

function Select({
  label,
  value,
  set,
  options,
}: {
  label: string
  value: string
  set: (s: string) => void
  options: string[]
}) {
  return (
    <label className="sel">
      <span className="sr-only">{label}</span>
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown />
    </label>
  )
}

function ThemeToggle() {
  const [theme, setTheme] = useState<string | null>(null)
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || 'light')
  }, [])
  const pick = (t: string) => {
    document.documentElement.dataset.theme = t
    try {
      localStorage.setItem('mlnay-theme', t)
    } catch {}
    setTheme(t)
  }
  return (
    <button
      className="theme-toggle"
      aria-label="切换白天黑夜"
      onClick={() => pick(theme === 'dark' ? 'light' : 'dark')}
    >
      <i className={theme === 'light' ? 'on' : ''}>
        <Sun />
      </i>
      <i className={theme === 'dark' ? 'on' : ''}>
        <Moon />
      </i>
    </button>
  )
}

export function Monitor() {
  const { data, error } = useSWR<typeof initial>(
    'https://mlnay-vps-monitor.marshaveyang.workers.dev/api/vps',
    async (u: string) => {
      const r = await fetch(u, { cache: 'no-store' })
      if (!r.ok) throw Error()
      return r.json()
    },
    { refreshInterval: 1800000 },
  )
  // 首屏不拿旧快照当数据：feed 回来前只显示骨架占位，
  // feed 失败时才用快照，并明确标注快照日期。
  const snapshot = !data && error ? initial : undefined
  const shown = data ?? snapshot
  const loading = !shown
  // 刷新失败（首次落到快照、或成功后下一轮失败保留旧 data）时，
  // 旧库存只能标历史状态并明确提示；恢复成功后 error 清除，警告自动撤销。
  const stale = !!error && !!shown
  // 快照仅借目录结构（供应商/地区/线路选项）稳住筛选区布局，不展示其库存与日期
  const catalog = shown ?? initial
  const [view, setView] = useState('主力精选')
  const [region, setRegion] = useState('全部地区')
  const [line, setLine] = useState('全部线路')
  const [stock, setStock] = useState(false)
  const [chosen, setChosen] = useState<string[]>([])
  const [modal, setModal] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (modal) dialog.current?.showModal()
    else dialog.current?.close()
  }, [modal])

  const reset = () => {
    setRegion('全部地区')
    setLine('全部线路')
    setStock(false)
  }
  const providers = [
    ...new Map(catalog.plans.map((p) => [p.provider, { name: p.provider, label: p.providerCN }])).values(),
  ].map((p) => ({
    ...p,
    intro: `覆盖${[...new Set(catalog.plans.filter((x) => x.provider === p.name).map((x) => x.locationCN))].join('、')}的三网优化套餐。`,
  }))
  const regions = [...new Set(catalog.plans.map((p) => p.locationCN))]
  const lines = [...new Set(catalog.plans.flatMap((p) => [p.routeTelecom, p.routeUnicom, p.routeMobile]))]
  const provider = providers.find((p) => p.name === view)
  const plans = (shown?.plans ?? []).filter(
    (p) =>
      (provider ? p.provider === view : p.isFeatured) &&
      (!stock || p.inStock) &&
      (region === '全部地区' || region === p.locationCN) &&
      (line === '全部线路' || [p.routeTelecom, p.routeMobile, p.routeUnicom].includes(line)),
  )
  const selected = (shown?.plans ?? []).filter((p) => chosen.includes(planId(p)))
  const toggle = (id: string) =>
    setChosen((old) => (old.includes(id) ? old.filter((i) => i !== id) : old.length < 3 ? [...old, id] : old))
  const updated = shown && new Date(shown.updatedAt).toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour12: false,
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <a
            className="brand"
            href="#"
            onClick={(e) => {
              e.preventDefault()
              setView('主力精选')
              reset()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <img src="/logo-mark.png" alt="mlnay 慕岚奈 logo" />
            <b>mlnay</b>
            <span>· 慕岚奈</span>
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <p className="kicker">
            <Server />
            一号营地 · 服务器
          </p>
          <h1>{provider ? provider.label + ' VPS 库存监控' : '优质三网优化线路 VPS 定时库存监控'}</h1>
          <p className="intro">
            {provider ? provider.intro : '只收主力爆款，按线路、地区、库存筛，帮你抢补货'}
          </p>
          <div className="sync">
            <span>
              <i className={'dot' + (loading || error ? ' off' : '')} />
              {loading
                ? '正在同步库存…'
                : stale
                  ? snapshot
                    ? `更新失败，以下为上次结果（${updated} 快照）`
                    : '更新失败，以下为上次结果'
                  : '监控运行中'}
            </span>
            <span>
              更新于 <b className="num">{updated || '—'}</b>
            </span>
            <span>{shown ? `${shown.plans.length} 个监控套餐` : '— 个监控套餐'}</span>
          </div>
        </section>

        <section className="filters" aria-label="筛选">
          <div className="providers" role="navigation" aria-label="套餐视图">
            {[{ name: '主力精选', label: '主力精选' }, ...providers].map((p) => (
              <button
                key={p.name}
                aria-current={view === p.name ? 'page' : undefined}
                onClick={() => {
                  setView(p.name)
                  reset()
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="filter-row">
            <Select label="地区" value={region} set={setRegion} options={['全部地区', ...regions]} />
            <Select label="线路" value={line} set={setLine} options={['全部线路', ...lines]} />
            <button
              className="switchline"
              role="switch"
              aria-checked={stock}
              onClick={() => setStock(!stock)}
            >
              <span className="ring">
                <Check />
              </span>
              只看有货
            </button>
          </div>
          <p className="count-line num">
            {loading
              ? '正在同步库存…'
              : `${provider ? provider.label + '全部套餐' : '精选套餐'} · ${plans.length} 个`}
          </p>
        </section>

        <section aria-label="套餐列表" aria-busy={loading}>
          {loading ? (
            <ul className="skeleton" aria-label="正在同步库存">
              {[72, 58, 66, 52].map((w) => (
                <li key={w} aria-hidden="true">
                  <i style={{ width: w + '%' }} />
                  <i style={{ width: w - 18 + '%' }} />
                </li>
              ))}
            </ul>
          ) : (
            <Plans plans={plans} chosen={chosen} toggle={toggle} showSpec={!!provider} stale={stale} />
          )}
          {!loading && !plans.length && (
            <div className="empty">
              没有符合条件的套餐。 <button onClick={reset}>清除筛选</button>
            </div>
          )}
          <div className="tablefoot">
            <span>勾选套餐可进行对比，最多选择 3 项</span>
            <span>
              {shown ? (
                <>
                  {shown.source} · {snapshot ? '快照更新于' : '更新于'}{' '}
                  <span className="num">{updated}</span>
                </>
              ) : (
                <>
                  更新于 <span className="num">—</span>
                </>
              )}
            </span>
            <span>每 30 分钟检查一次，显示最近一次成功检查的结果。含推荐链接，通过链接购买本站可能获得佣金，价格以商家结算页为准。</span>
          </div>
        </section>

        <section className="guides">
          <h2>知识库 · VPS</h2>
          {guides.map((g) => (
            <div key={g.track}>
              <p className="track-label">{g.track}</p>
              <ul className="rows">
                {g.rows.map((r) => (
                  <li key={r.href}>
                    <a className="article-row" href={r.href} target="_blank" rel="noopener noreferrer">
                      <span className="tag">{r.tag}</span>
                      <span className="t">
                        {r.title}
                        <span className="sub">{r.sub}</span>
                      </span>
                      <ChevronRight />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="about">
          <p className="motto">先爬山，再出海。</p>
          <p>
            mlnay 取自 <span lang="en">Mountains Love Nomad Architect Yang</span>，谐音「没来呢」。
          </p>
          <p>
            <a className="contact" href="mailto:yang@mlnay.com">
              联系
            </a>
          </p>
        </section>
      </main>

      <nav className="bottombar" aria-label="本站导航">
        <div className="tabs">
          <a href="https://mlnay.com">
            <Mountain />
            主站
          </a>
          <a href="https://blog.mlnay.com">
            <BookOpen />
            博客
          </a>
          <a
            href="#"
            className="on"
            aria-current="page"
            onClick={(e) => {
              e.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <Server />
            VPS
          </a>
          <a href="https://x.mlnay.com">
            <Wrench />
            X 工具
          </a>
        </div>
      </nav>

      {chosen.length > 0 && (
        <div className="comparebar">
          <b className="num">已选 {chosen.length} / 3</b>
          <button className="clear" onClick={() => setChosen([])}>
            清空
          </button>
          <button className="btn-dark" onClick={() => setModal('套餐对比')}>
            对比
          </button>
        </div>
      )}

      <dialog ref={dialog} onCancel={() => setModal('')} aria-labelledby="dialog-title">
        <div className="dialoghead">
          <h2 id="dialog-title">{modal}</h2>
          <button aria-label="关闭" onClick={() => setModal('')}>
            <X />
          </button>
        </div>
        {modal === '套餐对比' && (
          <div className="tablewrap">
            <table className="compare">
              <thead>
                <tr>
                  <th>配置</th>
                  {selected.map((p) => (
                    <th key={planId(p)}>{p.planName}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fields(stale).map(([k, f]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    {selected.map((p) => (
                      <td key={planId(p)}>{f(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </dialog>
    </>
  )
}
