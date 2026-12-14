import { Link } from "wouter";
import { openBuyMeACoffee } from "@/components/buy-me-a-coffee";

/** Small clickable eighth note used as the footer credit separator. */
function EighthNoteLink() {
  return (
    <Link
      href="/hidden-button"
      className="inline-flex items-center justify-center mx-1.5 px-0.5 text-base leading-none text-gray-400 hover:text-gold transition-colors align-middle"
      aria-label="About Zach, the other Button"
      data-testid="link-hidden-button"
      title="The other Button"
    >
      <span aria-hidden="true">♪</span>
    </Link>
  );
}

export function Footer() {
  const quickLinks = [
    { name: "Find Ensembles", href: "/directory" },
    { name: "Submit Your Group", href: "/submit-group" },
    { name: "Contact Us", href: "/contact" },
  ];

  return (
    <footer className="bg-dark-bg dark:bg-black text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h3 className="text-xl font-bold mb-2">Local Vocal</h3>
            <p className="text-gray-400 text-sm">
              Connecting voices across Kansas City's vibrant choral community.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-3">Quick Links</h4>
            <ul className="flex flex-col md:flex-row gap-4 md:gap-6">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                    data-testid={`link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openBuyMeACoffee}
                  className="bg-transparent border-0 p-0 cursor-pointer text-gray-400 hover:text-white transition-colors text-sm"
                  data-testid="link-buy-us-a-coffee"
                >
                  Buy Us a Coffee
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-6 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Local Vocal. All rights reserved.</p>
          <p className="mt-2 inline-flex items-center justify-center flex-wrap">
            <span>Vision by Kellyn</span>
            <EighthNoteLink />
            <span>Site by Zach</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
