import cases from './quality-cases.json'
import { newMedia } from '@/assets/new/media.js'

export const QUALITY_CASES = cases.map((item, index) => ({
  ...item,
  image: newMedia.quality.caseImages[index],
}))

export const QUALITY_PLATFORMS = [
  { id: 'redfruit', label: '红果短剧', cases: QUALITY_CASES.filter((item) => item.platform === '红果短剧') },
  { id: 'douyin', label: '抖音', cases: QUALITY_CASES.filter((item) => item.platform === '抖音') },
]

export default QUALITY_CASES
