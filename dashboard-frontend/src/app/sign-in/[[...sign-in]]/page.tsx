import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
      <SignIn 
        appearance={{
          elements: {
            formButtonPrimary: 'bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold',
            card: 'bg-[#18181b] border-zinc-800 text-white',
            headerTitle: 'text-white font-bold',
            headerSubtitle: 'text-zinc-400',
            socialButtonsBlockButton: 'bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700',
            dividerText: 'text-zinc-500',
            formFieldLabel: 'text-zinc-300',
            formFieldInput: 'bg-zinc-900 border-zinc-800 text-white',
            footerActionText: 'text-zinc-400',
            footerActionLink: 'text-indigo-400 hover:text-indigo-300'
          },
        }}
      />
    </div>
  );
}
