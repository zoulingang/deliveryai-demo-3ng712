import { Accessibility } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

interface ElderlyToggleProps {
  elderly: boolean
  onToggle: () => void
  className?: string
}

/** 首页/欢迎页的老人模式切换入口：状态由 App 统一管理，激活时高亮并切换文案。 */
export function ElderlyToggle({ elderly, onToggle, className }: ElderlyToggleProps) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={elderly}
      aria-label={elderly ? t('common.elderly_active_aria') : t('common.elderly_on')}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chili-500',
        elderly
          ? 'border-chili-500 bg-chili-500 text-white'
          : 'border-charcoal-900/10 bg-white/90 text-charcoal-700 hover:border-chili-500/40 hover:text-chili-600',
        className,
      )}
    >
      <Accessibility size={18} aria-hidden="true" />
      <span>{elderly ? t('common.elderly_active') : t('common.elderly_mode')}</span>
    </button>
  )
}
