/**
 * 图标组件 —— 统一用 currentColor 着色：颜色由使用处的 CSS `color` 决定。
 */
import React from 'react'

interface IconProps {
  size?: number
  className?: string
}

function Icon({
  size,
  viewBox = '0 0 16 16',
  className,
  children,
}: IconProps & { viewBox?: string; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/** 列表项右侧小箭头 */
export function IconChevronRight({ size = 14, className }: IconProps) {
  return (
    <Icon size={size} viewBox="0 0 14 14" className={className}>
      <path
        d="M5.25 10.5L8.75 7L5.25 3.5"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

/** AI 解析卡片行的「更多」箭头 */
export function IconArrowRight({ size = 20, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10.9764 10.0006L6.85156 5.87577L8.03008 4.69727L13.3334 10.0006L8.03008 15.3038L6.85156 14.1253L10.9764 10.0006Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** 关闭图标，1px 描边 */
export function IconClose({ size = 16, className }: IconProps) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M4 4L12 12M12 4L4 12"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </Icon>
  )
}

/** 阿里云 logo —— 官方 SVG，比例 4608:1024 */
export function IconAliyunLogo({ height = 16.5, className }: { height?: number; className?: string }) {
  return (
    <svg
      width={height * (4608 / 1024)}
      height={height}
      viewBox="0 0 4608 1024"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="阿里云"
      focusable="false"
    >
      <path d="M3266.56 773.12h327.68v-102.4h-327.68v-102.4H3584V35.84H2846.72v532.48h317.44v102.4h-327.68v102.4h327.68v112.64h-353.28v102.4h814.08v-102.4h-353.28v-112.64zM3276.8 138.24h215.04v112.64H3276.8V138.24z m0 215.04h215.04V460.8H3276.8V353.28zM3174.4 460.8h-215.04V353.28H3174.4V460.8z m0-209.92h-215.04V138.24H3174.4v112.64zM537.6 445.44H1075.2v122.88H537.6z" />
      <path d="M1341.44 5.12h-353.28L1075.2 128l256 81.92c46.08 15.36 76.8 61.44 76.8 107.52v389.12c0 46.08-30.72 92.16-76.8 107.52l-256 81.92-87.04 122.88h353.28c148.48 0 266.24-117.76 266.24-266.24V276.48c0-148.48-117.76-271.36-266.24-271.36zM276.48 814.08c-46.08-15.36-76.8-61.44-76.8-107.52V317.44c0-46.08 30.72-92.16 76.8-107.52l256-81.92L619.52 5.12H266.24C117.76 5.12 0 128 0 276.48v471.04c0 148.48 117.76 266.24 266.24 266.24h353.28l-87.04-122.88-256-76.8zM2493.44 250.88h-261.12v537.6h261.12V250.88z m-107.52 430.08h-56.32V353.28h56.32v327.68zM1848.32 988.16h102.4V138.24h107.52L1996.8 419.84v102.4h61.44v225.28c0 15.36-10.24 25.6-25.6 25.6h-25.6v102.4h51.2c56.32 0 102.4-46.08 102.4-102.4v-358.4H2099.2l61.44-281.6v-102.4h-312.32v957.44z" />
      <path d="M2206.72 138.24H2560v660.48c0 46.08-35.84 87.04-87.04 87.04h-76.8v102.4h107.52c87.04 0 163.84-71.68 163.84-163.84V138.24h35.84v-102.4h-496.64v102.4zM3763.2 40.96h737.28v102.4H3763.2zM4541.44 527.36v-102.4H3727.36v102.4h204.8l-163.84 358.4v102.4h691.2c30.72 0 51.2-25.6 51.2-51.2 0-10.24 0-15.36-5.12-20.48l-87.04-194.56h-112.64l76.8 163.84h-496.64l163.84-358.4h491.52z" />
    </svg>
  )
}

/** AI 四角星标识 */
export function IconSparkle({ size = 10, className }: IconProps) {
  return (
    <Icon size={size} viewBox="0 0 10 10" className={className}>
      <path
        d="M5 0.5C5.3 2.9 7.1 4.7 9.5 5 7.1 5.3 5.3 7.1 5 9.5 4.7 7.1 2.9 5.3 0.5 5 2.9 4.7 4.7 2.9 5 0.5Z"
        fill="currentColor"
      />
    </Icon>
  )
}

/** 书本图标 */
export function IconBook({ size = 16, className }: IconProps) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M8 3.3C6.9 2.5 5.5 2.1 3.7 2.1c-.7 0-1.3.07-1.7.15v10.5c.4-.08 1-.14 1.7-.14 1.8 0 3.2.4 4.3 1.2V3.3ZM8.9 3.3v10.5c1.1-.8 2.5-1.2 4.3-1.2.7 0 1.3.06 1.7.14V2.25c-.4-.08-1-.15-1.7-.15-1.8 0-3.2.4-4.3 1.2Z"
        fill="currentColor"
      />
    </Icon>
  )
}

/** 外部链接图标，1px 描边 */
export function IconExternalLink({ size = 12, className }: IconProps) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M6.5 3H3.5C3.22386 3 3 3.22386 3 3.5V12.5C3 12.7761 3.22386 13 3.5 13H12.5C12.7761 13 13 12.7761 13 12.5V9.5M9.5 3H13V6.5M13 3L7.5 8.5"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

/** 知识卡片展开箭头 */
export function IconChevronDown({ size = 16, className }: IconProps) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

/** 代码入口 */
export function IconCode({ size = 12, className }: IconProps) {
  return (
    <Icon size={size} viewBox="0 0 12 12" className={className}>
      <path
        d="M9.00015 7.9994L11.0003 5.9996L9.00015 3.9998M2.99967 3.9998L0.999512 5.9996L2.99967 7.9994M7.25001 2L4.74981 9.9992"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Icon>
  )
}

/** AI 解析标识 */
export function IconNetwork({ size = 16, className }: IconProps) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M3.33317 10.6671V8.66693C3.33317 8.4901 3.40341 8.32052 3.52845 8.19549C3.65348 8.07045 3.82306 8.00021 3.99989 8.00021H8.00021M3.33317 10.6671H1.99973C1.63151 10.6671 1.33301 10.9656 1.33301 11.3338V14.0007C1.33301 14.3689 1.63151 14.6674 1.99973 14.6674H4.66661C5.03483 14.6674 5.33333 14.3689 5.33333 14.0007V11.3338C5.33333 10.9656 5.03483 10.6671 4.66661 10.6671H3.33317ZM8.00021 8.00021H12.0005C12.1774 8.00021 12.3469 8.07045 12.472 8.19549C12.597 8.32052 12.6672 8.4901 12.6672 8.66693V10.6671M8.00021 8.00021V5.33333M12.6672 10.6671H11.3338C10.9656 10.6671 10.6671 10.9656 10.6671 11.3338V14.0007C10.6671 14.3689 10.9656 14.6674 11.3338 14.6674H14.0007C14.3689 14.6674 14.6674 14.3689 14.6674 14.0007V11.3338C14.6674 10.9656 14.3689 10.6671 14.0007 10.6671H12.6672ZM8.00021 5.33333H9.33365C9.70187 5.33333 10.0004 5.03483 10.0004 4.66661V1.99973C10.0004 1.63151 9.70187 1.33301 9.33365 1.33301H6.66677C6.29855 1.33301 6.00005 1.63151 6.00005 1.99973V4.66661C6.00005 5.03483 6.29855 5.33333 6.66677 5.33333H8.00021Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Icon>
  )
}
