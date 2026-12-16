import { ArrowUpRight } from 'lucide-react'
import type catalog from '@/public/data/vps.json'

export type Plan = (typeof catalog.plans)[number]
export const planId = (p: Plan) => p.provider + '|' + p.planName
export const spec = (v: string | number | null, unit = '') => (v == null ? '以官网为准' : v + unit)
export function splitPrice(p: Plan) {
  const [amount, period] = p.priceOriginal.split('/')
  return { amount: amount.trim(), period: period?.trim() }
}
export function Status({ stock, stale }: { stock: boolean; stale?: boolean }) {
  return (
    <span className={'status' + (stock ? '' : ' out')}>
      <i />
      {`${stale ? '历史' : ''}${stock ? '有货' : '缺货'}`}
    </span>
  )
}

export function Plans({
  plans,
  chosen,
  toggle,
  showSpec,
  stale,
}: {
  plans: Plan[]
  chosen: string[]
  toggle: (p: string) => void
  showSpec: boolean
  stale?: boolean
}) {
  return (
    <ul className="plans">
      {plans.map((p) => {
        const id = planId(p)
        const { amount, period } = splitPrice(p)
        return (
          <li className="plan" key={id}>
            <input
              type="checkbox"
              checked={chosen.includes(id)}
              disabled={!chosen.includes(id) && chosen.length >= 3}
              onChange={() => toggle(id)}
              aria-label={'对比 ' + p.planName}
            />
            <div className="plan-main">
              <div className="plan-top">
                <span className="plan-provider">{p.providerCN}</span>
                <Status stock={p.inStock} stale={stale} />
              </div>
              <strong className="plan-name">
                {showSpec && p.isFeatured && <span className="recommend">推荐</span>}
                {p.planName}
              </strong>
              <p className="plan-meta">
                {p.locationCN}
                <span className="sep">·</span>电信 {p.routeTelecom}
                <span className="sep">·</span>联通 {p.routeUnicom}
                <span className="sep">·</span>移动 {p.routeMobile}
                <br />
                {p.traffic} / 月<span className="sep">·</span>
                {p.bandwidth}
                {showSpec && (p.cpu != null || p.ram != null || p.disk != null) && (
                  <>
                    <span className="sep">·</span>
                    {spec(p.cpu, ' 核')} · {spec(p.ram)} · {spec(p.disk)}
                  </>
                )}
              </p>
            </div>
            <div className="plan-side">
              <span>
                <span className="price num">
                  {amount}
                  {period && <small> / {period}</small>}
                </span>
                <span className="monthly num" style={{ display: 'block' }}>
                  折合 ¥{p.priceMonthlyCNY.toFixed(2)} / 月
                </span>
              </span>
              <span>
                <a
                  className="btn-light"
                  href={p.affiliateLink}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  aria-label={'去' + p.providerCN + '官网 ' + p.planName}
                >
                  去官网 <ArrowUpRight />
                </a>
                <span className="refnote" style={{ display: 'block', textAlign: 'center', marginTop: 4 }}>
                  推荐链接
                </span>
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
