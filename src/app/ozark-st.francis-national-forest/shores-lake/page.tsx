import NewForestPage, { newForestMetadata } from '@/components/pages/new-forests/NewForestPage'
import { shoresLake as content } from '@/content/defaults/shores-lake'

const PATH = '/ozark-st.francis-national-forest/shores-lake'

export const metadata = newForestMetadata(content, PATH)

export default function ShoresLakePage() {
  return <NewForestPage content={content} path={PATH} />
}
