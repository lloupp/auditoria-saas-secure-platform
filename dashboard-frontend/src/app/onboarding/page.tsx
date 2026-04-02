import { OrganizationSwitcher } from "@clerk/nextjs";

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070b14] px-4 text-center">
      <div className="max-w-md space-y-8">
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

        <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1424] p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-6">
            <p className="text-sm font-medium text-[#00d4aa]">
              Clique abaixo para gerenciar seus Workspaces
            </p>
            <OrganizationSwitcher 
              hidePersonal={true}
              afterCreateOrganizationUrl="/"
              afterSelectOrganizationUrl="/"
              appearance={{
                elements: {
                  rootBox: "w-full flex justify-center",
                  organizationSwitcherTrigger: "w-full max-w-xs bg-[#1e2d3d] hover:bg-[#2e3d4d] text-white py-3 px-6 rounded-xl transition-all border border-[#00d4aa20]",
                  organizationPreviewTextContainer: "text-white",
                  organizationPreviewMainIdentifier: "text-white font-semibold"
                }
              }}
            />
          </div>
        </div>

        <p className="text-xs text-[#475569]">
          Você poderá trocar de organização a qualquer momento através do header.
        </p>
      </div>
    </div>
  );
}
