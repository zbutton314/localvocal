import { useState } from "react";
import { Link } from "wouter";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { openBuyMeACoffee } from "@/components/buy-me-a-coffee";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

function CuriosityPrize() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-center py-4">
      <button
        type="button"
        className={`prize-gift${open ? " is-open" : ""}`}
        aria-label={open ? "Prize revealed: a cake" : "Wrapped prize — click to unwrap"}
        aria-pressed={open}
        onClick={() => setOpen((value) => !value)}
      >
        <div className="prize-cake" aria-hidden="true">
          <div className="prize-cake-layer prize-cake-bottom" />
          <div className="prize-cake-ribbon" />
          <div className="prize-cake-layer prize-cake-top" />
          <div className="prize-cake-icing" />
          <span className="prize-note prize-note-left">♪</span>
          <span className="prize-note prize-note-right">♫</span>
          <span className="prize-note prize-note-top">♪</span>
          <div className="prize-candle">
            <div className="prize-flame" />
          </div>
        </div>
        <div className="prize-box-body" aria-hidden="true" />
        <div className="prize-box-lid" aria-hidden="true">
          <div className="prize-bow">
            <span className="prize-bow-knot" />
          </div>
        </div>
      </button>
    </div>
  );
}

export default function HiddenButton() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Header />

      <section className="bg-gradient-to-r from-[#688799] to-[#1B303C] py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-white/70 text-sm uppercase tracking-widest mb-3">
            Congratulations, you found the hidden button
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3">
            Zach Button
          </h1>
          <p className="text-xl text-white/90">
            Site engineer · Occasional baritone · Married to the mission
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-lg text-gray-600 leading-relaxed">
          <p>
            Hi — I'm Zach. If Kellyn is the reason Local Vocal exists, I'm the reason the buttons
            actually do something when you click them. She brings the coda, I bring the code.
            She holds a rest, I handle the REST. She sings a scale, I make it scale. You get the
            idea.
          </p>

          <p>
            By day, I'm a machine learning engineer working to help college students graduate
            faster. By night, I'm a Ph.D. student in Computer Science, desperately
            wishing I could graduate faster. And on weekends, I build and maintain this site.
            If you're wondering, I can always use more{" "}
            <button
              type="button"
              onClick={openBuyMeACoffee}
              className="bg-transparent border-0 p-0 cursor-pointer text-gold font-medium underline underline-offset-2 decoration-gold/50 hover:decoration-gold transition-colors"
            >
              coffee
            </button>
            .
          </p>

          <p>
            I'm a 23-year choral singer too, and equally passionate about our mission to create
            more lifelong musicians. That's why I care that ensembles show up in our directory
            with the right information - filtered by your interests, not by their advertising
            budgets.
          </p>

          <p className="text-[#355667] font-medium">
            So thanks for poking around. Most people never even find the eighth note. Here's a
            reward for your curiosity.
          </p>

          <CuriosityPrize />

          <div className="pt-4 flex justify-center">
            <Link href="/">
              <Button
                size="lg"
                className="bg-gold hover:bg-gold-light text-white font-semibold px-8 py-6 text-base"
              >
                <Home className="mr-2 h-5 w-5" />
                Back to the show
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
