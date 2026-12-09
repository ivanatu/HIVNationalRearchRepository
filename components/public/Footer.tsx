import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#13263d] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <img src="/uploads/logos/ug-log.jpg" alt="Uganda AIDS Commission" className="h-14 w-auto object-contain"/>
              <div>
                <div className="font-bold text-white">Uganda HIV Research Repository</div>
                <div className="text-xs text-slate-400">Uganda AIDS Commission</div>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              A national open-access archive for HIV research, policy briefs, programme reports, datasets and evidence produced in Uganda.
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">Browse</h3>
            <ul className="space-y-2 text-sm">
              {[["Thematic Areas","/thematic-areas"],["Resources","/resources"],["Community","/community"]].map(([label,href]) => (
                <li key={href}><Link href={href} className="text-slate-400 hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">Repository</h3>
            <ul className="space-y-2 text-sm">
              {[["About","/about"],["Submit research","/contact"],["Search","/search"],["Administrator","/admin"]].map(([label,href]) => (
                <li key={href}><Link href={href} className="text-slate-400 hover:text-white">{label}</Link></li>
              ))}
            </ul>
            <div className="mt-5 text-sm text-slate-400"><div>uac@uac.go.ug</div><div className="mt-1">+256 414 288065</div></div>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-700 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} Uganda AIDS Commission. Uganda HIV Research Repository.
        </div>
      </div>
    </footer>
  );
}
