import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2544] text-[#C9A227] shadow-md">
        <Compass className="h-7 w-7" />
      </div>
      <div className="space-y-2 max-w-md">
        <h1 className="text-3xl font-extrabold text-[#0F2544]">Página não encontrada</h1>
        <p className="text-sm text-slate-600">
          O endereço acessado não existe ou o anúncio foi desativado do diretório público.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="gold">
          <Link href="/">
            <Home className="h-4 w-4" />
            Voltar ao Início
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/empresas">Explorar Diretório de Empresas</Link>
        </Button>
      </div>
    </div>
  );
}
