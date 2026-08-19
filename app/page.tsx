import { BuilderForm } from "@/components/BuilderForm";
import { TopNavBar } from "@/components/TopNavBar";

export default function Home() {
  return (
    <>
      <TopNavBar />
      <main className="mx-auto flex w-full max-w-container-max flex-col items-center px-margin-mobile pb-section-gap pt-[120px] md:px-margin-desktop">
        <div className="mb-element-gap w-full max-w-3xl text-center">
          <h1 className="font-display text-display text-on-surface">
            What do you want to build?
          </h1>
          <p className="font-body-lg text-body-lg mx-auto mt-4 max-w-2xl text-on-surface-variant">
            Describe what you need, choose the tools it should know about,
            and get a concrete plan back — from a model call that only sees
            the integrations you selected.
          </p>
        </div>
        <BuilderForm />
        <footer className="font-caption text-caption mt-element-gap w-full max-w-4xl text-on-surface-variant/70">
          Integrations are contextual only. Nothing here connects to a real
          Stripe, Shopify, Gmail, Slack, or Google Sheets account.
        </footer>
      </main>
    </>
  );
}
