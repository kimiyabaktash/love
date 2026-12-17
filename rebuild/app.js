import { loadStyles } from './core/styles.js'
import { setupFeatures, useWorkspace } from './core/workspace.js'
import { Shell } from './ui/shell.js'
import { routes, loaders } from './core/routes.js'

const root = ReactDOM.createRoot(document.getElementById('root'))
const render = React.createElement
setupFeatures()
const sectionFromHash = () => routes.has(location.hash.slice(1)) ? location.hash.slice(1) : 'home'
const views = new Map(Array.from(loaders, ([id, load]) => [id, React.lazy(async () => {
  const [view] = await Promise.all([load(), loadStyles(id)])
  return view
})]))

function App() {
  const [section, change] = React.useState(sectionFromHash)
  React.useEffect(() => {
    const navigate = () => { change(sectionFromHash()); window.scrollTo(0,0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const props = useWorkspace(section,id => { location.hash = id })
  const View = views.get(section)
  const content = render(View, {...props,key:props.profile+'/'+section})
  return render(Shell, props, render(React.Suspense, {fallback:null}, content))
}
root.render(render(App))
