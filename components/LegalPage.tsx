import { SiteChrome } from "./SiteChrome";
export function LegalPage({title,children}:{title:string;children:React.ReactNode}){return <SiteChrome><main id="main" className="container legal"><article><h1>{title}</h1>{children}</article></main></SiteChrome>}
