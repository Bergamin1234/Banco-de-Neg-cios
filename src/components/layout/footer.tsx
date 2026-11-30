import Link from "next/link";
import { Compass, Shield, Users, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F2544] text-slate-300 border-t border-[#1D3E6E]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C9A227] text-[#0F2544]">
                <Compass className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">Banco de Negócios</span>
            </div>
            <p className="text-sm text-slate-300/90 leading-relaxed">
              Fortalecendo laços profissionais, fomentando negócios de confiança entre Irmãos e gerando oportunidades gratuitas de carreira para Maçons, DeMolays, Filhas de Jó e Comunidade.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C9A227] mb-3">
              Diretório & Planos
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/empresas" className="hover:text-white transition-colors">
                  Explorar Empresas e Serviços
                </Link>
              </li>
              <li>
                <Link href="/#planos" className="hover:text-white transition-colors">
                  Plano Mensal — R$ 20,00/mês
                </Link>
              </li>
              <li>
                <Link href="/#planos" className="hover:text-white transition-colors">
                  Plano Anual — R$ 200,00/ano (2 meses grátis)
                </Link>
              </li>
              <li>
                <Link href="/painel/empresa" className="hover:text-white transition-colors">
                  Banners Promocionais & Gerador Social
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C9A227] mb-3">
              Carreiras (100% Gratuito)
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/vagas" className="hover:text-white transition-colors">
                  Vagas de Emprego Abertas
                </Link>
              </li>
              <li>
                <Link href="/cadastro?tipo=CANDIDATO" className="hover:text-white transition-colors">
                  Cadastrar Currículo Gratuitamente
                </Link>
              </li>
              <li>
                <Link href="/curriculos" className="hover:text-white transition-colors">
                  Buscar Talentos por Vínculo
                </Link>
              </li>
              <li>
                <Link href="/painel/curriculo" className="hover:text-white transition-colors">
                  Privacidade e Controle LGPD
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C9A227] mb-3">
              Compromisso Institucional
            </h3>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Shield className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>Conformidade integral com a LGPD (Lei nº 13.709/2018), com opção de ocultação ou exclusão imediata de dados.</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Users className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>Apoio permanente às Ordens Paramaçônicas (Ordem DeMolay e Filhas de Jó).</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-300">
              <Sparkles className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>Integração nativa com WhatsApp e Instagram para divulgação orgânica.</span>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Banco de Negócios. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <Link href="/entrar" className="hover:text-white">
              Área Restrita
            </Link>
            <span>•</span>
            <Link href="/admin" className="hover:text-white">
              Administração
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
