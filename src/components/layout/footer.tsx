import Link from "next/link";
import { Compass, Shield, Users } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#09172B] text-slate-300 border-t-4 border-[#C9A227]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#C9A227] text-[#09172B]">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">
                Banco de Negócios
              </span>
            </div>
            <p className="text-xs text-slate-300/90 leading-relaxed">
              Portal institucional voltado ao fortalecimento de negócios entre Irmãos, divulgação empresarial e oferta gratuita de currículos e vagas de emprego.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5C148] mb-3 border-b border-white/10 pb-1.5">
              Diretório & Planos
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/empresas" className="hover:text-white transition-colors">
                  Diretório de Empresas e Serviços
                </Link>
              </li>
              <li>
                <Link href="/#planos" className="hover:text-white transition-colors">
                  Plano Mensal — R$ 20,00/mês
                </Link>
              </li>
              <li>
                <Link href="/#planos" className="hover:text-white transition-colors">
                  Plano Anual — R$ 200,00/ano
                </Link>
              </li>
              <li>
                <Link href="/painel/empresa" className="hover:text-white transition-colors">
                  Painel do Anunciante e Banners
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5C148] mb-3 border-b border-white/10 pb-1.5">
              Carreiras (Gratuito)
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/vagas" className="hover:text-white transition-colors">
                  Mural de Vagas de Emprego
                </Link>
              </li>
              <li>
                <Link href="/cadastro?tipo=CANDIDATO" className="hover:text-white transition-colors">
                  Cadastrar Currículo Gratuito
                </Link>
              </li>
              <li>
                <Link href="/curriculos" className="hover:text-white transition-colors">
                  Consultar Banco de Currículos
                </Link>
              </li>
              <li>
                <Link href="/painel/curriculo" className="hover:text-white transition-colors">
                  Controle de Privacidade LGPD
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5C148] mb-3 border-b border-white/10 pb-1.5">
              Governança & LGPD
            </h3>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Shield className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>
                Conformidade com a LGPD (Lei nº 13.709/2018), com ocultação ou exclusão imediata de dados pelo titular.
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Users className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>
                Integração fraterna entre Maçons, Ordem DeMolay, Filhas de Jó e Comunidade.
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Banco de Negócios. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <Link href="/entrar" className="hover:text-white">
              Acesso Restrito
            </Link>
            <span>|</span>
            <Link href="/admin" className="hover:text-white">
              Administração
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
