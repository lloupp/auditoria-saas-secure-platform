import { CreateOrganization, OrganizationList } from "@clerk/nextjs";

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070b14] px-4 py-12 text-center">
      <div className="w-full max-w-2xl space-y-8">
        <div className="space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-[#00d4aa] to-[#0891b2] text-3xl shadow-[0_0_20px_#00d4aa40]">
            🛡️
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Bem-vindo ao AuditoriaSaaS
          </h1>
          <p className="text-lg text-[#64748b]">
            Para começar a auditar, você precisa criar ou selecionar um Workspace (Organização).
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Create Organization Section */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Novo Workspace</h2>
            <p className="text-sm text-[#475569]">Inicie uma nova jornada de auditoria para sua empresa.</p>
            <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1424] p-2 shadow-2xl overflow-hidden">
              <CreateOrganization 
                afterCreateOrganizationUrl="/"
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "bg-transparent shadow-none border-none",
                    headerTitle: "text-white text-lg",
                    headerSubtitle: "text-[#64748b] text-sm",
                    formFieldLabel: "text-white",
                    formButtonPrimary: "bg-[#00d4aa] hover:bg-[#00b08e] text-black font-semibold rounded-xl transition-all shadow-[0_0_12px_#00d4aa40]"
                  }
                }}
              />
            </div>
          </div>

          {/* Join Organization Section */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Suas Organizações</h2>
            <p className="text-sm text-[#475569]">Selecione um workspace existente para continuar.</p>
            <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1424] p-2 shadow-2xl min-h-[300px] overflow-hidden">
              <OrganizationList
                hidePersonal={true}
                afterSelectOrganizationUrl="/"
                afterCreateOrganizationUrl="/"
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "bg-transparent shadow-none border-none",
                    headerTitle: "hidden",
                    headerSubtitle: "hidden",
                    organizationPreviewMainIdentifier: "text-white",
                    organizationPreviewSecondaryIdentifier: "text-[#64748b]",
                    organizationSwitcherTrigger: "text-zinc-400 hover:text-white transition-colors w-full",
                    userButtonBox: "bg-[#1e2d3d] border border-[#00d4aa20] rounded-xl p-3 hover:bg-[#2e3d4d] transition-all"
                  }
                }}
              />
            </div>
          </div>
        </div>

        <p className="pt-8 text-xs text-[#475569]">
          Você poderá trocar de organização a qualquer momento através do header.
        </p>
      </div>
    </div>
  );
}
