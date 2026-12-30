import { useTranslation } from 'react-i18next'
import { AlertTriangle, Armchair, ArrowRight, Baby, Flame, MapPin, ShieldAlert, Soup, Sparkles, Store, Users, Utensils } from 'lucide-react'
import hotpot from '@/assets/hotpot.jpg'
import { Button } from '@/components/ui/button'
import { ElderlyToggle } from '@/components/ElderlyToggle'
import { tableAreas } from '@/data/menu'

interface WelcomeViewProps {
  table: string
  elderly: boolean
  onToggleElderly: () => void
  onEnter: () => void
}

const familyItems = [
  { key: 'welcome.family.chair', icon: Armchair },
  { key: 'welcome.family.tableware', icon: Utensils },
  { key: 'welcome.family.meal', icon: Soup },
] as const

const safetyTips = [
  { key: 'welcome.safety.tip1', icon: Flame, iconClass: 'text-chili-500' },
  { key: 'welcome.safety.tip2', icon: AlertTriangle, iconClass: 'text-amber-500' },
  { key: 'welcome.safety.tip3', icon: Users, iconClass: 'text-chili-500' },
] as const

export function WelcomeView({ table, elderly, onToggleElderly, onEnter }: WelcomeViewProps) {
  const { t } = useTranslation()
  const areaKey = tableAreas[table]
  const tableLabel = areaKey ? `${table} · ${t(areaKey)}` : table

  return (
    <main className="relative flex min-h-screen items-start justify-center overflow-hidden bg-rice-100 paper-noise sm:items-center">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-chili-100 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-100 blur-3xl" />

      <div className="relative mx-auto w-full max-w-md px-5 py-8 md:max-w-4xl md:py-6">
        <div className="mb-2 flex justify-end">
          <ElderlyToggle elderly={elderly} onToggle={onToggleElderly} />
        </div>

        <section className="animate-rise overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-float backdrop-blur">
          <div className="grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            {/* 门店图片 + 问候语 */}
            <div className="flex flex-col">
              <div className="relative h-44 overflow-hidden sm:h-52 md:h-48 lg:h-52">
                <img src={hotpot} alt={t('welcome.img_alt')} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/80 via-charcoal-900/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div className="flex items-center gap-2">
                    <Store size={18} className="opacity-80" />
                    <div>
                      <p className="text-xs opacity-80">{t('common.simulated_store')}</p>
                      <h2 className="text-lg font-bold">{t('common.store_name')}</h2>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs backdrop-blur">{t('common.open')}</span>
                </div>
              </div>

              {/* 问候语 */}
              <div className="flex flex-1 flex-col justify-center px-6 py-6 text-center">
                <div className="mb-4 inline-flex items-center justify-center gap-2 self-center rounded-full border border-chili-500/20 bg-chili-50 px-3 py-1.5 text-xs font-bold text-chili-600">
                  <Sparkles size={13} /> {t('welcome.badge')}
                </div>
                <h1 className="text-3xl font-extrabold leading-tight text-charcoal-900 sm:text-4xl">
                  {t('welcome.title')}
                </h1>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-base font-semibold text-charcoal-500">
                  <MapPin size={16} className="text-chili-500" />
                  {t('welcome.you_at')} {tableLabel}
                </p>
              </div>
            </div>

            {/* 亲子友好 / 儿童点餐引导 / 儿童安全提示 */}
            <div className="space-y-2 border-t border-charcoal-900/5 px-6 py-5 md:border-l md:border-t-0 md:py-4">
              <section aria-labelledby="welcome-family-title" className="rounded-2xl bg-rice-100/80 p-3">
                <h3 id="welcome-family-title" className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900">
                  <Baby size={16} className="text-chili-500" aria-hidden="true" />
                  {t('welcome.family.title')}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {familyItems.map(({ key, icon: Icon }) => (
                    <li
                      key={key}
                      className="flex items-center gap-1.5 rounded-full border border-charcoal-900/5 bg-white px-3 py-1.5 text-xs font-bold text-charcoal-700 shadow-sm"
                    >
                      <Icon size={14} className="text-chili-500" aria-hidden="true" />
                      {t(key)}
                    </li>
                  ))}
                </ul>
                <p className="mt-2.5 text-xs leading-5 text-charcoal-500">{t('welcome.family.service_hint')}</p>
              </section>

              <section aria-labelledby="welcome-kids-order-title" className="rounded-2xl border border-chili-500/15 bg-chili-50/70 p-3">
                <h3 id="welcome-kids-order-title" className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900">
                  <Utensils size={16} className="text-chili-500" aria-hidden="true" />
                  {t('welcome.kids_order.title')}
                </h3>
                <p className="mt-2 text-xs leading-5 text-charcoal-700">{t('welcome.kids_order.body')}</p>
              </section>

              <section aria-labelledby="welcome-safety-title" className="rounded-2xl border border-amber-400/50 bg-amber-100/70 p-3">
                <h3 id="welcome-safety-title" className="flex items-center gap-2 text-sm font-extrabold text-charcoal-900">
                  <ShieldAlert size={16} className="text-chili-500" aria-hidden="true" />
                  {t('welcome.safety.title')}
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-5 text-charcoal-700">
                  {safetyTips.map(({ key, icon: Icon, iconClass }) => (
                    <li key={key} className="flex gap-1.5">
                      <Icon size={14} className={`mt-0.5 shrink-0 ${iconClass}`} aria-hidden="true" />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          {/* 进入点餐按钮 */}
          <div className="border-t border-charcoal-900/5 px-6 py-5">
            <Button onClick={onEnter} className="w-full">
              {t('welcome.enter')}
              <ArrowRight size={17} />
            </Button>
          </div>
        </section>
      </div>
    </main>
  )
}
