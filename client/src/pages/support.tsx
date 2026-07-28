import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Coffee } from "lucide-react";

const KOFI_EMBED_URL =
  "https://ko-fi.com/localvocal/?hidefeed=true&widget=true&embed=true";

export default function Support() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Header />

      <section className="bg-gradient-to-r from-[#688799] to-[#1B303C] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-4">
            <Coffee className="h-10 w-10 text-gold" aria-hidden="true" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Buy Us a Coffee
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto">
            Local Vocal is a labor of love. If the directory has helped you find your next
            ensemble, a coffee keeps the lights on — and the caffeine flowing.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <iframe
            id="kofiframe"
            src={KOFI_EMBED_URL}
            className="block w-full border-0 bg-white"
            height={712}
            title="Support Local Vocal on Ko-fi"
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}
